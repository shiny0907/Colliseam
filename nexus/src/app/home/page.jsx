import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function() {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({
        cookies: () => cookieStore
    });
    const { data: { session }, error } = await supabase.auth.getSession();

    const userInfo = {
        email: "",
        username: "",
        id: ""
    }

    const {data: {user}} = await supabase.auth.getUser()
    if(session){
        userInfo.email = user.email;
    }


    if(session){
        return(
            <>
                <div className="flex flex-col p-4">
                    <div className="flex flex-col items-center bg-red-500">
                        {/* <h1 className='text-3xl font-bold'>Home</h1> */}
                        <div>[Insert profile picture]</div>
                        <h4 className='text-3xl font-semibold'>Welcome {userInfo.email}!</h4>
                    </div>
                    <div>
                        <h2 className='text-2xl'>Recommended Courses</h2>
                        <div>
                            [insert carousal of courses]
                        </div>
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