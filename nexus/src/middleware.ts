import {createMiddlewareClient} from '@supabase/auth-helpers-nextjs'
import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'


export async function middleware(req: NextRequest){
    const res = NextResponse.next();
    // const supabase = createMiddlewareClient({req, res});

    const cookieStore = cookies();
    const supaabase = createRouteHandlerClient({
        cookies: () => cookieStore
    });
    const { data: { session }, error } = await supaabase.auth.getSession();


    let signedIn = false;
    // async function getUser(){
    const {data: {user}} = await supaabase.auth.getUser()
    if (user) {
        console.log("User is:" + user.email)
        signedIn = true;
    }
    console.log("Signed in is: " + signedIn)


    if (session) {
        signedIn = true;
        console.log("Signed in is: " + signedIn);
    } else if (!session) {
        console.log("User is not signed in.")
        signedIn = false;
    }
    if(session && req.nextUrl.pathname.startsWith('/accounts/login')) {
        console.log("Redirecting to /home")
        return NextResponse.rewrite(new URL('/home', req.url))
    } else if(!session && req.nextUrl.pathname.startsWith('/accounts/login')){
        console.log("Redirecting to /accounts/login from login.jsx")
        return NextResponse.next();
    }

    
    
    
    if(session && req.nextUrl.pathname.startsWith('/accounts/')) {
        console.log("Redirecting to settings page.")
        return NextResponse.redirect('/accounts/settings')
    }

    if(!session && req.nextUrl.pathname.startsWith('/accounts/settings')) {
        console.log("No session. Redirecting to /")
        return NextResponse.redirect('/')

    }

    return res;
}

export const config = {
    matcher: [
        '/home',
        '/accounts/settings'
    ]
}