import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import CsvUploadModal from '@/components/admin/csv-upload-modal' // <--- Import New Component

export default async function SubjectManagerPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  
  // 1. Fetch Subject
  const { data: subject } = await supabase
    .from('subjects')
    .select('title')
    .eq('id', id)
    .single()

  if (!subject) return notFound()

  // 2. Fetch Stats (ROBUST METHOD)
  
  // A. Total Pool Size
  const { data: banks } = await supabase
    .from('question_banks')
    .select('id')
    .eq('subject_id', id)

  const bankIds = banks?.map(b => b.id) || []
  let questionCount = 0

  if (bankIds.length > 0) {
    const { count } = await supabase
      .from('questions')
      .select('id', { count: 'exact', head: true })
      .in('question_bank_id', bankIds)
    
    questionCount = count || 0
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <Link href="/dashboard/admin/manage-content" className="flex items-center gap-2 text-gray-400 font-bold mb-2 hover:text-black text-xs uppercase tracking-wider">
            <ArrowLeft className="w-3 h-3" /> Back to Content Manager
          </Link>
          <h1 className="text-3xl font-black text-gray-900">{subject.title}</h1>
          <p className="text-gray-500 font-medium">Question Pool</p>
        </div>
        
        {/* --- REPLACED LINK WITH MODAL --- */}
        <CsvUploadModal subjectId={id} subjectTitle={subject.title} />

      </div>

      <p className="text-gray-700 font-medium">{questionCount} questions in this subject.</p>
      <p className="mt-2 text-sm text-gray-500">Upload a CSV to add questions, then build full mock tests from Mock Blueprints.</p>
    </div>
  )
}