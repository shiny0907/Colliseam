import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){
    const requestUrl = new URL(req.url)
    const code = requestUrl.searchParams.get('code')
    if(code){
        const cookieStore = cookies();
        const supabase = createRouteHandlerClient({cookies: () => cookieStore}) // creates route handler client
        await supabase
            .auth
            .exchangeCodeForSession(code) // exchanges code for session, starts a session using cookies
    }
    return NextResponse.redirect(requestUrl.origin)
}