import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    const url = new URL(req.url);

    const formData = await req.formData()
    const email = String(formData.get('email'))
    console.log("Email is: " + email)
    const password = String(formData.get('password'))
    console.log("Password is: " + password)

    const cookieStore = cookies();

    const supabase = createRouteHandlerClient({
        cookies: () => cookieStore
    })

    const { data, error } = await supabase
        .auth
        .signUp({
            email, password,
            options: {
                emailRedirectTo: `${url.origin}/auth/callback`
            }
    });

    if(data){
        console.log("User data: " + data)
    }
    if(error){
        console.log("Error: " + error)
    }

    return NextResponse.redirect(url.origin, {
        status: 301
    })
}