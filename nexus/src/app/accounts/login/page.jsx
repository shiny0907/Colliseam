// import { useRouter } from "next/navigation";
// import { useState, useEffect } from "react"
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { handleSave } from "@/global/functionality/storing";
import { redirect } from "next/navigation"
import { createClient } from "@supabase/supabase-js";



export default async function LoginPage(){
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    const { data: { session }, error } = await supabase.auth.getSession();
    console.log("Session from login page is: " + session);

    if(session){
        redirect("/home")
    }
    return(
        <>
        <div className="min-h-screen flex items-center justify-center dark:bg-gray-950">
            <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md overflow-y-hidden">
                    <h1 className="text-2xl font-bold mb-4">Sign In</h1>
                    <form action="/auth/login" method="post">
                        <div className="mb-4">
                            <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">
                                Email
                            </label>
                            <input 
                                type="email"
                                name="email"
                                placeholder="johndoe@example.com"
                                // value={email} 
                                // onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" 
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"
                            />

                            <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">
                                Password
                            </label>
                            <input 
                                type="password"
                                name="password"
                                // value={password}
                                // onChange={(e) => setPassword(e.target.value)}  
                                placeholder="password123" 
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"/>
                            
                            <a href="/accounts/signup" className="text-blue-500 hover:underline">Not a member?</a>
                            <button className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-100 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">
                                Sign In
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>

    );
}