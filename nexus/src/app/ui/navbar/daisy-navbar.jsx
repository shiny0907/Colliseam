'use client'

import Link from "next/link";
// import { getServerSession } from "next-auth";
import { useState, useEffect } from "react";
import { inter, roboto } from "@/app/ui/fonts"
// import NavLinks from "@/app/dashboard/ui/nav-links";
import LoggedIn from "@/app/ui/user-session/logged-in"
import { handleSpecificLoad } from "@/global/functionality/storing";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"


export default function Navbar() {
    // const session = await getServerSession();
    const supabase = createClientComponentClient();
    const [user, setUser] = useState(null);

    useEffect(() => {

        async function getUser(){
            const {data: {user}} = await supabase.auth.getUser()
            setUser(user)
            // console.log("User is: " + user.email)
        }
        getUser();
        
    }, []);


    return (
        <div className={`${inter.className} z-20 navbar bg-base-100 flex space-x-5 sticky top-0 drop-shadow-md`}>
            <div className="flex-0">
                <a className="btn bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold" href="/">Nexus<span className="ml-6 text-4xl text-neutral-content font-extralight">/</span></a>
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
