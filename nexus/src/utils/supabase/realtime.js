import { createClient } from './client'

const supabase = createClient()

export const initializeRealtimeConfig = async () => {
  await supabase.realtime.setAuth(
    (await supabase.auth.getSession())?.data?.session?.access_token
  )
}

export const getRealtimeClient = () => supabase.realtime
