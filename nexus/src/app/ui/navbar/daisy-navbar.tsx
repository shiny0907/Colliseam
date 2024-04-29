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
        <div className={`${inter.className} bg-[#C8D9E8] px-4 z-20 navbar flex space-x-5 sticky top-0 justify-between`}>
            <div className="flex-0">
                <Link className=" bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold" href={(data?.user) ? '/home' : "/"}> {/* {session ? '/home' : "/"} */}
                    Nexus
                </Link>
            </div>
            <div className="flex flex-1 ml-auto space-x-5 text-sm text-black font-bold justify-end">
                    <div className="dropdown -mr-6">
                        <div tabIndex={0} role="button" className="text-sm m-1">Learn</div>
                        <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB]  rounded-box w-max">
                            <li>
                                <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                                    <p className="w-full">Courses</p>
                                    <p className="text-neutral-400">Tools for Web Developers</p>
                                </Link>
                            </li>
                            <li>
                                <Link href="/learn/solo" className="flex flex-col -space-y-2 w-full">
                                    <p className="w-full">Solo Learn</p>
                                    <p className="w-full text-neutral-400">Learn what it takes</p>
                                    {/* <p className="text-neutral-400">Tools for Web Developers</p> */}
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div className="dropdown">  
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
                        <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB] rounded-box w-max">
                            <li>
                                <Link href="/community/you" className="flex flex-col -space-y-2 w-full">
                                    <p className="w-full">Your Communities</p>
                                    <p className="w-full text-neutral-400">Communities you're apart of</p>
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
                        <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB] rounded-box w-max">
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

            {!(data?.user) && 
                <div className="ml-auto">
                    <Link className=" bg-[#00317D] text-white font-bold py-2 px-5 rounded-full text-lg" href="/accounts/signup">Get Started</Link>
                </div>
            }
            
            {!!(data?.user) && 
                <LoggedIn/>
            }
        </div>
    )
}