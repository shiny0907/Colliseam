// 'use client'

import Link from "next/link";
import { inter } from "@/app/ui/fonts"
import LoggedIn from "@/app/ui/user-session/logged-in"
import { createClient } from '@/utils/supabase/server'



export default async function Navbar() {

    const supabase = createClient()


    const { data, error } = await supabase.auth.getUser()    

    if(!error && data?.user) {
        console.log("User email is: " + data?.user?.email)
    }


    return (
        <div className={`${inter.className} z-20 navbar bg-base-100 flex space-x-5 sticky top-0 drop-shadow-md`}>
            <div className="flex-0">
                <Link className="btn bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold" href={(data?.user) ? '/home' : "/"}> {/* {session ? '/home' : "/"} */}
                    Nexus
                <span className="ml-6 text-4xl text-neutral-content font-extralight">/</span></Link>
            </div>
            <div className="flex-1 space-x-5 text-neutral-500">
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Learn</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li>
                            <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                                <p className="w-full">Our Courses</p>
                                <p className="text-neutral-400">Courses created by the community!</p>
                            </Link>
                        </li>
                        <li>
                            <Link href="/learn/solo" className="flex flex-col -space-y-2 w-full mr-auto">
                                <p className="w-full">Solo Learn</p>
                                <p className="text-neutral-400">Learn on your own!</p>
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Communities</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li>
                            <Link href="/community/you" className="flex flex-col -space-y-2 w-full">
                                <p className="w-full">Your Communities</p>
                                <p className="text-neutral-400">Communities you're apart of</p>
                            </Link>
                        </li>
                        <li>
                            <Link href="/community" className="flex flex-col -space-y-2 w-full">
                                <p className="w-full">Join a community</p>
                                {/* <p className="text-neutral-400">Tools for Web Design</p> */}
                            </Link>
                        </li>
                        <li>
                            {data?.user && 
                                <>
                                    <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                                        <p className="w-full">Create a community</p>
                                    </Link>
                                </>
                            }
                        </li>
                    </ul>
                </div>

                <div className="">
                    <Link className="text-sm" href="/jobs">Jobs</Link>
                </div>
                {/* <div className="">
                    <Link className="text-sm" href="/mission">Our Mission</Link>
                </div> */}
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Tools</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li>
                            <Link href="/learn" className="flex flex-col -space-y-2 w-max">
                                <p className="w-full">Web Dev</p>
                                <p className="text-neutral-400">Tools for Web Developers</p>
                            </Link>
                        </li>
                        <li>
                            <Link href="/learn" className="flex flex-col -space-y-2 w-max">
                                <p className="w-full">Web Design</p>
                                <p className="text-neutral-400">Tools for Web Design</p>
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="text-sm m-1">Creators</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-max">
                        <li>
                            <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                                <p className="w-full">Become a Creator</p>
                                <p className="text-neutral-400">Tools for Web Developers</p>
                            </Link>
                        </li>
                        <li>
                            <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                                <p className="w-full">Learn what it takes</p>
                                {/* <p className="text-neutral-400">Tools for Web Developers</p> */}
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            {!(data?.user) && <>
            <div className="ml-auto">
                <Link className="btn btn-ghost btn-md text-lg" href="/accounts/signup">Sign Up</Link>
            </div>
            <div className="flex-none ml-2 ">
                <Link className="btn btn-success btn-md text-lg" href="/accounts/login">Sign In</Link>
            </div></>
            }
            
            {!!(data?.user) && <>
                <LoggedIn/>
            </>
            }
        </div>
    )
}
