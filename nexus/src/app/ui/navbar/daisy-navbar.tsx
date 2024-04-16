// 'use client'

import Link from "next/link";
import { inter } from "@/app/ui/fonts"
import LoggedIn from "@/app/ui/user-session/logged-in"
import { handleSpecificLoad } from "@/global/functionality/storing";
import { createClient } from "@supabase/supabase-js";
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createBrowserClient } from "@supabase/ssr";



export default async function Navbar() {
    const cookieStore = cookies();
    // const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    //     cookies: () => cookies()
    // });

    // const supabase = createRouteHandlerClient({
    //     cookies: () => cookies()
    // });

    // const { data: { session }, error } = await supabase.auth.getSession();

    // const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!, 
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value || undefined;
                }
            }
        }
    );

    // const { data: { session }, error } = await supabase.auth.getUser();
    

    // async function getUser(){
    const {data: {user}} = await supabase.auth.getUser()
    if(user){
        console.log("User is: ehheeh " + user!.email);
    }
    // console.log("Error is: " + error)
    console.log("Session is: " + user);
    // }
    // getUser();

    // if (error) {
    //     console.error("An error occurred while fetching session data: ", error);
    // }

    // const session = true;


    return (
        <div className={`${inter.className} z-20 navbar bg-base-100 flex space-x-5 sticky top-0 drop-shadow-md`}>
            <div className="flex-0">
                <Link className="btn bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold" href={user ? '/home' : "/"}> {/* {session ? '/home' : "/"} */}
                    Nexus
                <span className="ml-6 text-4xl text-neutral-content font-extralight">/</span></Link>
            </div>
            <div className="flex-1 space-x-5 text-neutral-500">
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Learn</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li><Link href="/learn" className="flex flex-col -space-y-2 w-max"><p className="w-full">Our Courses</p> <p className="text-neutral-400">Courses created by the community!</p></Link></li>
                        <li><Link href="/learn/solo" className="flex flex-col -space-y-2 w-max"><p className="w-full">Solo Learn</p> <p className="text-neutral-400">Learn on your own</p></Link></li>
                    </ul>
                </div>
                <div className="">
                    <Link className="text-sm" href="/community">Communities</Link>
                </div>

                <div className="">
                    <Link className="text-sm" href="/jobs">Jobs</Link>
                </div>
                <div className="">
                    <Link className="text-sm" href="/mission">Our Mission</Link>
                </div>
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Tools</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li><Link href="/learn" className="flex flex-col -space-y-2 w-max"><p className="w-full">Web Dev</p><p className="text-neutral-400">Tools for Web Developers</p></Link></li>
                        <li><Link href="/learn" className="flex flex-col -space-y-2 w-max"><p className="w-full">Web Design</p><p className="text-neutral-400">Tools for Web Design</p></Link></li>
                    </ul>
                </div>
            </div>

            {!user && <>
            <div className="ml-auto">
                <Link className="btn btn-ghost btn-md text-lg" href="/accounts/signup">Sign Up</Link>
            </div>
            <div className="flex-none ml-2 ">
                <Link className="btn btn-success btn-md text-lg" href="/accounts/login">Sign In</Link>
            </div></>
            }
            
            {!!user && <>
                <LoggedIn/>
            </>
            }
        </div>
    )
}
