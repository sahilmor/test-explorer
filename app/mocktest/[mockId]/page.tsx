import MockTestInterface from '../MockTestInterface'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'

export default async function MockExamPage({ 
  params 
}: { 
  params: Promise<{ mockId: string }> 
}) {
  const { mockId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // 2. FETCH USER PROFILE (For Role Check & Mock Interface)
  // Using user.id directly as it's standard for Supabase relations
  const { data: userData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!userData) return notFound()
    

  // 2. Fetch Mock Test Details
  const { data: mockTest, error: mockError } = await supabase
    .from('mock_tests')
    .select('*')
    .eq('id', mockId)
    .single()

  if (mockError || !mockTest) {
    console.error("Mock Test fetch error:", mockError)
    return notFound()
  }

  // 3. Fetch Questions linked to this Mock Test
  const { data: questionsData, error: qError } = await supabase
    .from('questions')
    .select(`
      id,
      text, 
      direction,
      options:question_options (id, text),
      mock_test_questions!inner(mock_test_id)
    `)
    .eq('mock_test_questions.mock_test_id', mockId)

  if (qError) {
    console.error("Questions fetch error:", qError)
  }

  // 4. Transform Data (FIXED TYPE ERROR HERE)
  const questions = questionsData?.map((q: any) => ({
    id: q.id,
    // FIX 2: Map DB column 'text' to BOTH 'text' and 'question_text'
    // This satisfies the TypeScript error requiring 'text'
    text: q.text, 
    direction: q.direction,
    question_text: q.text, 
    options: q.options,
    marks: 4 // Default marks
  })) || []

  // 5. Start an attempt. The database allows one open attempt per test, so a
  // duplicate error (23505) means it already exists, even if two page loads race
  const { error: attemptError } = await supabase
    .from('exam_attempts')
    .insert({ user_id: user.id, mock_test_id: mockId })

  if (attemptError && attemptError.code !== '23505') {
    console.error("Attempt creation failed:", attemptError)
    return redirect('/dashboard/exams')
  }
  
  return (
    <MockTestInterface 
      exam={mockTest} 
      questions={questions} 
      mockId={mockId} 
      user={userData} 
    />
  )
}