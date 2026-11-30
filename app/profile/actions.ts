'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { toWhatsAppNumber } from '@/lib/whatsapp'

export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to update your profile.' }
  }

  const fullName = formData.get('fullName') as string
  const phone = formData.get('phone') as string
  const state = formData.get('state') as string
  const city = formData.get('city') as string
  const stream = formData.get('stream') as string
  const whatsappOptIn = formData.get('whatsappOptIn') === 'on'
  const parentPhone = String(formData.get('parentPhone') ?? '').trim()
  const parentOptIn = formData.get('parentOptIn') === 'on'

  if (whatsappOptIn && !toWhatsAppNumber(phone)) return { error: 'Enter a valid 10-digit mobile number to get results on WhatsApp.' }
  if (parentPhone && !toWhatsAppNumber(parentPhone)) return { error: "Enter a valid 10-digit mobile number for your parent's WhatsApp." }
  if (parentOptIn && !parentPhone) return { error: "Add your parent's WhatsApp number to send the weekly report." }
  
  // Update Profile
  const { error } = await supabase
    .from('profiles')
    .update({ 
      full_name: fullName,
      phone: phone,
      state: state,
      city: city,
      stream: stream,
      // Only when the WhatsApp section was on the form
      ...(formData.has('parentPhone') && { whatsapp_opt_in: whatsappOptIn, parent_phone: parentPhone || null, parent_whatsapp_opt_in: parentOptIn }),
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    console.error('Profile Update Error:', error.message) // Check your terminal for this!
    return { error: `Update failed: ${error.message}` }
  }

  revalidatePath('/profile')
  revalidatePath('/dashboard')
  return { success: true }
}