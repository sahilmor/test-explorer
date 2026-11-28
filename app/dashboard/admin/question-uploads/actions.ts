'use server'

import { createClient } from '@/lib/supabase/server'
import { requireSuperAdmin } from '@/lib/auth/require-role'
import { revalidatePath } from 'next/cache'
import { parse } from 'csv-parse/sync'
import { formatDate } from '@/lib/dates'

// 1. Interface for Type Safety
interface CSVQuestionRow {
  [key: string]: string | undefined; 
}

// --- HELPER: Parse CSV and Insert ---
async function parseAndInsertQuestions(file: File, parentId: string) {
  const fileContent = await file.text()
  const supabase = await createClient()

  console.log(`[CSV] Processing file. Size: ${fileContent.length} bytes`)

  // 2. Parse CSV with Robust Header Normalization
  const records = parse(fileContent, {
    columns: (headers: string[]) => 
      headers.map(h => 
        h.trim()
         .toLowerCase()
         .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '') // Remove symbols
         .replace(/\s+/g, '_') // Space to underscore
      ),
    skip_empty_lines: true,
    trim: true,
    relax_quotes: true,
    bom: true 
  }) as CSVQuestionRow[]

  if (records.length === 0) {
    return { error: "Parsed 0 records. Check if CSV is empty." }
  }

  // Debug: Log headers to help troubleshoot missing columns
  console.log(`[CSV] Parsed ${records.length} rows. Headers:`, Object.keys(records[0]))

  let insertedCount = 0
  let skippedCount = 0
  let errors: string[] = []

  for (const [index, row] of records.entries()) {
    try {
      // 3. Robust Mapping (Handle multiple common header names)
      const qText = row.question || row.text || row.question_text || row.q || row.question_name
      const qDesc = row.description || row.direction || row.passage || row.instructions
      const qExp = row.explanation || row.rationale || row.solution || row.exp
      
      const optA = row.option_a || row.a || row.opt_a || row.option1
      const optB = row.option_b || row.b || row.opt_b || row.option2
      const optC = row.option_c || row.c || row.opt_c || row.option3
      const optD = row.option_d || row.d || row.opt_d || row.option4
      
      const correctVal = row.correct_option || row.answer || row.correct || row.ans || row.correct_answer || row.right_answer || row.answer_key

      // Validate critical fields
      if (!qText || !optA || !optB || !correctVal) {
        console.warn(`[CSV] Skipping Row ${index + 1}: Missing critical data (Q, A, B, or Correct Answer).`)
        skippedCount++
        continue
      }

      // 4. Prepare Data
      const qData: any = {
        text: qText,
        direction: qDesc || null,
        order_index: index + 1,
        question_bank_id: parentId
      }

      // 5. Insert Question
      const { data: question, error: qError } = await supabase
        .from('questions')
        .insert(qData)
        .select()
        .single()

      if (qError) throw new Error(`DB Insert Error: ${qError.message}`)

      // 6. Insert Options
      const rawOptions = [
        { text: optA, label: 'A' },
        { text: optB, label: 'B' },
        { text: optC, label: 'C' },
        { text: optD, label: 'D' },
      ]
      
      const cleanCorrect = correctVal.toString().trim().replace(/^Option\s+/i, '')

      const filled = rawOptions.filter(o => o.text && o.text.trim() !== '')
      const correctIndex = filled.findIndex(opt =>
        cleanCorrect.toUpperCase() === opt.label ||
        cleanCorrect.toLowerCase() === opt.text!.toString().toLowerCase()
      )

      // 7. Insert options one by one (keeps A-D order), then the protected answer key
      let saveError = correctIndex < 0 ? 'Correct answer does not match any option' : ''
      let correctOptionId = ''
      for (const [i, opt] of filled.entries()) {
        if (saveError) break
        const { data: saved, error: optError } = await supabase
          .from('question_options')
          .insert({ question_id: question.id, text: opt.text })
          .select('id')
          .single()
        if (optError) saveError = `Option Insert Error: ${optError.message}`
        else if (i === correctIndex) correctOptionId = saved.id
      }
      if (!saveError) {
        const { error: keyError } = await supabase
          .from('question_answer_keys')
          .insert({ question_id: question.id, correct_option_id: correctOptionId, explanation: qExp || null })
        if (keyError) saveError = `Answer Key Insert Error: ${keyError.message}`
      }
      if (saveError) {
        // A question without an answer key cannot be scored, so remove it
        await supabase.from('questions').delete().eq('id', question.id)
        throw new Error(saveError)
      }

      insertedCount++

    } catch (err: any) {
      console.error(`[CSV] Error Row ${index + 1}:`, err.message)
      errors.push(`Row ${index + 1}: ${err.message}`)
    }
  }

  console.log(`[CSV] Complete. Inserted: ${insertedCount}, Skipped: ${skippedCount}`)

  if (insertedCount === 0) {
    return { error: `Failed to insert questions. Errors: ${errors.slice(0, 3).join(', ')}` }
  }
  
  return { success: true, inserted: insertedCount }
}

// --- MAIN ACTION: Upload Bank & Trigger Auto-Generation ---
export async function uploadQuestionBankAction(formData: FormData) {
  await requireSuperAdmin()
  const supabase = await createClient()
  
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const subject_id = formData.get('subject_id') as string
  const csvFile = formData.get('csv_file') as File

  if (!csvFile || csvFile.size === 0) return { error: 'No file uploaded' }

  // 1. Create Question Bank Container (This appends to the Subject Pool)
  const { data: bank, error } = await supabase
    .from('question_banks')
    .insert({ 
      title: title || `Upload ${formatDate(Date.now())}`, 
      description, 
      subject_id 
    })
    .select('id')
    .single()

  if (error) return { error: `Failed to create bank: ${error.message}` }

  // 2. Parse CSV & Insert Questions
  const result = await parseAndInsertQuestions(csvFile, bank.id)

  if (result?.error) {
    console.error("CSV Processing Failed:", result.error)
    // Rollback: Delete the empty bank if CSV fails
    await supabase.from('question_banks').delete().eq('id', bank.id)
    return { error: result.error || "CSV Upload Failed" }
  }

  revalidatePath(`/dashboard/admin/subjects/${subject_id}/edit`)
  revalidatePath(`/dashboard/admin/manage-content`)
  
  return { success: true }
}
