'use server'
import { createClient } from '@/utils/supabase/server'
import Home from '@/app/home/home'

export default async function RenderHome() {

        return(
            <>
                <Home/>
            </>
        )
    
}