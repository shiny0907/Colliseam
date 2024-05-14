import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server";
import Feed from "./functionality/feed";
import Trending from "./components/trending"
import Jobs from "./components/jobs"
import Search from "./components/search"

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
        }
    } catch (error) {
        // alert('Error loading user data!')
        // alert('Error: ' + error)
        console.log('Error loading user data! ' + error.message)
    }


    if(user){
        return(
            <>
                <div className="h-svh flex space-x-4 p-4">
                   
                    <div className="h-full w-3/4 bg-orange-500 flex flex-row items-center">
                        {/* Insert a feed component */}
                        <Feed /> 
                    </div>
                    <div className="h-full w-1/4 flex flex-col space-y-10 items-center">
                        {/* Insert trending things, jobs */}
                        <div className="-mb-6 w-full">
                            <Search/>
                        </div>
                        <Trending/>
                        <Jobs/>
                        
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