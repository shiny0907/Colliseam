'use server'
import { supabase } from '@/utils/supabase/superclient'

// const servicekey = process.env.SUPABASE_SERVICE_KEY!

// const supabase = createClient(
//   'https://yerinlyysexrpzplasnt.supabase.co', 
//   'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllcmlubHl5c2V4cnB6cGxhc250Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcxMjk2Mzk1MiwiZXhwIjoyMDI4NTM5OTUyfQ.-geSMWYfQSo_AvMyWef7fxAcC9XttzvTBzNkpjYdDr8',  {
//     auth: {
//       autoRefreshToken: false,
//       persistSession: false
//     }
//   }
// )


export async function accountExists(email: string) {
    const { data, error } = await supabase.auth.admin.listUsers()
    if (error) {
        console.error('Error checking if account exists:', error)
        return false
    } else if( !error && data) {
        console.log('Data:', )
        for(let i = 0; i < data.users.length; i++) {
            if(data.users[i].email === email) {
                return true
            }
        }
        return false
    }
}