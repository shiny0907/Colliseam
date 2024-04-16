import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import SurvMain from "@/app/accounts/get-started/form";
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'

export default async function GetStarted() {
    const supabase = createRouteHandlerClient({
        cookies: () => cookies()
    });

    const { data: { session }, error } = await supabase.auth.getSession();

    let profileData = {
        email: '',
        profpic: null,
        aboutme: '',
        interests: '',
        achievements: {},
        coursestaking: {},
        coursestaken: {},
        g_created: {},
        g_in: {},
        username: ''
    }

    if(!session){
        redirect("/accounts/login")
    }

    return (
        <div className="min-h-screen flex items-center justify-center w-full dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md">
                    <h1 className="text-2xl font-bold mb-4" >Setup your Profile</h1>
                    <form method="post" >
                        <div className="mb-4">
                            {/* <FadeIn delay={0.6}> */}
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Profile Picture
                                </label>
                                <input type="file" name="profpic" accept="image/*"
                                //  onChange={handleImageUpload} 
                                />
                                <div className="text-xs text-red-500 block">
                                    <b>DISCLAIMER: </b>The image you upload now will get uploaded to your profile immediately.
                                    If you dislike it, you can change it later.
                                </div>
                            {/* </FadeIn> */}

                            {/* <FadeIn delay={0.7}> */}
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Your About Me
                                </label>
                                {/* <input name="aboutme" type="text" className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" required/> */}
                                <textarea
                                value={profileData.aboutme}
                                name="aboutme"
                                // onChange={handleFormData}
                                
                                className="resize-none min-h-20 border border-gray-300 rounded p-2 // text-sm shadow appearance-none w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                />
                            {/* </FadeIn> */}

                            {/* <FadeIn delay={0.9}> */}
                                <h2 className="text-sm font-bold">Gender:</h2>

                                <div className="text-sm">
                                    <input type="radio" id="male" name="gender" value="male"></input>
                                    <label htmlFor="male" className="ml-2">Male</label><br/>
                                </div>
                                
                                <div className="text-sm">
                                    <input type="radio" id="male" name="gender" value="male"></input>
                                    <label htmlFor="male" className="ml-2">Female</label><br/>
                                </div>

                                <div className="text-sm">
                                    <input type="radio" id="male" name="gender" value="male"></input>
                                    <label htmlFor="male" className="ml-2">Non-Binary</label><br/>
                                </div>

                                <div className="text-sm">
                                    <input type="radio" id="male" name="gender" value="male"></input>
                                    <label htmlFor="male" className="ml-2">Prefer not to say</label><br/>
                                </div>
                            {/* </FadeIn> */}

                            {/* <FadeIn delay={1}> */}
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Interests
                                </label>
                                <textarea
                                // value={profileData.interests}
                                name="interests"
                                // onChange={handleFormData}
                                maxLength={100}
                                className="resize-none min-h-20 border border-gray-300 rounded p-2 // text-sm shadow appearance-none w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                />
                            {/* </FadeIn> */}
                                                        
                            <button type="submit" className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-150 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">
                                Submit
                            </button>
                        </div>
                    </form>
                </div>
            </div>
    );
}
