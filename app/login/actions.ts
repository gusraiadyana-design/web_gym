'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

function translateAuthError(message: string): string {
  const msg = message.toLowerCase()
  if (msg.includes('password should be at least 6 characters')) {
    return 'Kata sandi harus minimal 6 karakter.'
  }
  if (msg.includes('user already registered')) {
    return 'Email ini sudah terdaftar.'
  }
  if (msg.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi.'
  }
  if (msg.includes('valid password')) {
    return 'Kata sandi tidak valid.'
  }
  return message
}

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    const translatedError = translateAuthError(error.message)
    redirect(`/login?error=${encodeURIComponent(translatedError)}`)
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    const translatedError = translateAuthError(error.message)
    redirect(`/buat-Akun?error=${encodeURIComponent(translatedError)}`)
  }

  // Ensure the user is signed out so they have to log in manually
  await supabase.auth.signOut()

  revalidatePath('/', 'layout')
  redirect('/login?message=Pendaftaran+berhasil.+Silakan+masuk.')
}
