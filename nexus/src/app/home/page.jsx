import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server";
import AvatarPic from "@/app/accounts/settings/components/AvatarPic"
import LevelCard from "@/app/profile/components/Levelcard";
import AchievementsCard from "@/app/profile/components/AchievementsCard";
import CoursesCard from "@/app/profile/components/Coursescard"

import Link from "next/link"

export default async function Home() {
    const supabase = createClient()
    

    const userInfo = {
        email: "",
        username: "",
        userId: "",
        avatarUrl: ''
    }

    const { data: {user}, error } = await supabase.auth.getUser()    
    if(user){
        userInfo.email = user?.email;
    }

    try{
        const { data, error, status } = await supabase
            .from('profiles')
            .select(`username, avatar_url`)
            .eq('id', user?.id)
            .single()
        console.log("User ID is: " + user?.id)
        if(error && status !== 406){
            throw error
        }

        if(user){
            console.log("User id is: " + user?.id)
            userInfo.avatarUrl = data.avatar_url
            userInfo.username = data.username
            userInfo.userId = user?.id
            
            // setUserId(user?.id)
            // setUsername(data.username)
            // setAvatarUrl(data.avatar_url)
        }
    } catch (error) {
        // alert('Error loading user data!')
        // alert('Error: ' + error)
        console.log('Error loading user data! ' + error.message)
    }

    let courses = {
        name: 'woah'
    }


    if(user){
        return(
            <>
                <div className="h-dvh grid grid-rows-2 p-4">
                    <div className="">
                        <div className="flex flex-col items-center justify-center rounded-full">
                            <AvatarPic
                                uid={user?.id ?? null}
                                url={"/"+ userInfo.avatarUrl ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                                size={200}                            
                            />
                            <h4 className='text-3xl font-semibold'>Welcome {userInfo.username}!</h4>

                        </div>
                    </div>
                    <div className="h-full flex flex-row space-x-8">
                        <div className="p-4 bg-[#EEEFF0] h-full w-1/4 md:w-1/6 rounded-lg flex justify-center">
                            <h2 className='text-2xl font-bold'>Friends</h2>                                                        
                        </div>
                        
                        <div className="flex flex-row space-x-4 w-full">
                            <div className="w-full md:w-2/5 h-1/2 md:h-full">
                                <AchievementsCard className={`h-full md:h-1/2`}/>
                            </div>
                        </div>
                        <div className="p-4 bg-[#EEEFF0] h-full w-1/4 md:w-full rounded-lg flex flex-col justify-center border-2 border-gray-300">
                            <h2 className='text-2xl font-bold'>Continue where you left off</h2>
                            {courses.name !== ''?   <CoursesCard className={`h-full md:h-3/6 w-1/2`} latest={'HTML'}/> : ''}
                                                     
                        </div>
                        {/* <div className="flex self-end">
                            <LevelCard className={`w-full`} xp={0}/>
                        </div> */}
                    </div>
                    
                </div>
            </>
        )
    } else {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="flex flex-col space-y-2 justify-center">
                    <h1 className="text-4xl font-bold ">Sign in to  <span className="underline">access</span>.</h1>
                    <div className="flex flex-row justify-center space-x-4">
                    <Link href="/" className=" p-2 text-xl font-semibold text-white bg-gray-400 border-2 rounded-xl transition duration-100 hover:scale-95">Go Home</Link>
                    <button className=" p-2 text-xl font-semibold text-white bg-neutral-400 border-2 rounded-xl transition duration-100 hover:scale-95">Visit Courses</button>
                    </div>
                    <Link href="/accounts/login" className=" p-2 text-xl font-semibold text-white bg-red-500 rounded-xl transition duration-100 hover:scale-105">
                        Sign In
                    </Link>
                </div>
            </div>
        )
    }    
}