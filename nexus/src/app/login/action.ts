'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'
// import supaClient from '@/utils/supabase/superclient' // Fix the import statement

export async function login(formData: FormData) {
  const supabase = createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    redirect('/error')
  }

  revalidatePath('/home', 'layout')
  redirect('/home')
}

export async function signup(formData: FormData) {
  const supabase = createClient()
  // const superClient = supaClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }
  // const username = formData.get('username') as string

  // console.log("Username used to sign up is " + username)

  const { error } = await supabase.auth.signUp(data)
  console.log("Error with sign up: " + error?.message, "Error code: " + error?.code)

  // try {
  //   await superClient.from('profiles').upsert({
  //     username: username,
  //     email: data.email,
  //   })
  // } catch (error) {
  //   console.log("Error with upserting profile: " + error)
  // }

  if (error) {
    redirect('/error')
  }

  revalidatePath('/auth/notification', 'layout')
  redirect('/auth/notification')
}
