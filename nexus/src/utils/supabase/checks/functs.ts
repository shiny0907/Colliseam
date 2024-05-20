'use server'
import { supabase } from '@/utils/supabase/superclient'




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