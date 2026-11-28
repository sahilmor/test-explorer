import { createClient } from '@/lib/supabase/server'
import SubjectUploader from '@/components/admin/subject-uploader'

export default async function QuestionUploadsPage() {
  const supabase = await createClient()

  const { data: rawStreams } = await supabase
    .from('categories')
    .select(`
      id, 
      title, 
      courses (
        id, 
        title, 
        subjects (
          id, 
          title,
          question_banks (
            id,
            questions (count)
          )
        )
      )
    `)
    .order('title')

  const streams = rawStreams?.map((stream: any) => ({
    ...stream,
    courses: stream.courses.map((course: any) => ({
      ...course,
      subjects: course.subjects.map((subject: any) => {
        const totalQuestions = subject.question_banks.reduce((sum: number, bank: any) => {
          const bankQuestionCount = bank.questions?.[0]?.count || 0
          return sum + bankQuestionCount
        }, 0)

        return {
          ...subject,
          banks_count: subject.question_banks.length, 
          total_questions: totalQuestions 
        }
      })
    }))
  })) || []

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex items-center gap-3 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight">Question Uploads</h1>
          <p className="text-ink-2 font-medium">Select a subject to bulk upload questions into the Pool.</p>
        </div>
      </div>

      <SubjectUploader streams={streams} />
    </div>
  )
}