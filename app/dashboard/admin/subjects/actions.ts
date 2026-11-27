'use server'

import { createClient } from '@/lib/supabase/server'
import { requireSuperAdmin } from '@/lib/auth/require-role'
import { revalidatePath } from 'next/cache'

// -----------------------------------------------------------------------------
// SUBJECT CRUD ACTIONS
// -----------------------------------------------------------------------------

export async function createSubjectAction(formData: FormData) {
  await requireSuperAdmin()
  const supabase = await createClient()
  const title = formData.get('title') as string
  const course_id = formData.get('course_id') as string

  const { error } = await supabase.from('subjects').insert({ title, course_id })
  
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/admin/manage-content')
  revalidatePath('/dashboard/admin/subjects')
}

export async function updateSubjectAction(formData: FormData) {
  await requireSuperAdmin()
  const supabase = await createClient()
  const id = formData.get('id') as string
  const title = formData.get('title') as string
  const course_id = formData.get('course_id') as string

  const { error } = await supabase.from('subjects').update({ title, course_id }).eq('id', id)
  
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/admin/manage-content')
  revalidatePath('/dashboard/admin/subjects')
}

export async function deleteSubjectAction(formData: FormData) {
  await requireSuperAdmin()
  const supabase = await createClient()
  const id = formData.get('id') as string

  // Foreign keys cascade to question banks, questions, options and answer keys
  const { error } = await supabase.from('subjects').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/admin/manage-content')
  revalidatePath('/dashboard/admin/subjects')
  return { success: true }
}
