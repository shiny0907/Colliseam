import { createClient } from '@/utils/supabase/server'

export function checkUserLoggedIn() {
    //check
    const checkSession = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const { data: { session }, error } = await supabase.auth.getSession()
    
      if (error) {
        console.error('Error getting session:', error)
        return false
      }
    
      if (session) {
        
        return true
      } else {
        console.log('No user is logged in.')
        return false
      }
    }
    return checkSession
}