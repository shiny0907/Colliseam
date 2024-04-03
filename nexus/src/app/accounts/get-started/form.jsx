'use client'

import { FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react"
import { handleSave } from "@/global/functionality/storing";
import ExpandingTextInput from "@/app/accounts/get-started/components/ExpandingTextInput"
import FadeIn from "@/app/ui/animations/FadeIn"



export default function Form(){
    const router = useRouter()

    const [profileData, setProfileData] = useState({
        email: '',
        profpic: '',
        aboutme: '',
        interests: '',
        achievements: '',
        coursestaking: '',
        coursestaken: '',
        g_created: '',
        g_in: ''
    });
    let userInfo = {
        email: "",
        username: "",
    }
    useEffect(() => {
        if (typeof window !== 'undefined' && window.localStorage) {
            const userDataString = localStorage.getItem('userData');

            // Check if the userData exists in localStorage
            if (userDataString) {
                try {
                    // Parse the userData object from JSON format
                    const userData = JSON.parse(userDataString);
            
                    // Access the email object within the userData object
                    const emailObject = userData.email;
                    const usernameObject = userData.username;
            
                    // Check if the email object exists
                    if (emailObject) {
                        console.log("Email:", emailObject.email);
                        userInfo.email = emailObject.email;
                        console.log(userInfo.email)
                        setProfileData({email: userInfo.email})
                        profileData.email = userInfo.email;
                        console.log("Profile Data ", profileData)
                        // Access the email property within the emailObject
                        // Access the username property within the usernameObject
                        // console.log("Username:", usernameObject.username);
                        // This will log the email value, e.g., "john@example.com"
                    } else {
                        console.log("Email object not found in userData.");
                    }

                    if (usernameObject) {
                        console.log("Username:", usernameObject.userName);
                        userInfo.username = usernameObject.userName;
                        console.log(userInfo.username)
                        // Access the username property within the usernameObject
                        // console.log("Username:", usernameObject.username);
                        // This will log the userName value, e.g., "
                    }
                } catch (error) {
                    console.error("Error parsing userData:", error);
                }
            } else {
                console.log("userData not found in localStorage.");
            }
        }
      }, []);

    const handleFormData = (e) => {
        setProfileData({
            ...profileData,
            [e.target.name]: target.value
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const response = await fetch('/api/setprofiledata', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(profileData)
            });
      
            if (!response.ok) {
              throw new Error('Network response was not ok');
            }

            if(!response?.error){
                router.push(`/profile/${userInfo.username}`);
                router.refresh();
            } else{
                alert(response.error)
            }
      
            const data = await response.json();
            console.log(data); // Handle response data
        } catch (error) {
        console.error('There was a problem with your fetch operation:', error);
        }
      
        
        
        // console.log({ response })
        // console.log("testt")

        // if(!response?.error){
        //     router.push("/profile");
        //     router.refresh();
        // }else{
        //     alert(response.error)
        // }
    }

    


    return(

        <>
        <FadeIn delay={0.5}>
            <div className="min-h-screen flex items-center justify-center w-full dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md">
                        <h1 className="text-2xl font-bold mb-4">Setup your Profile</h1>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <FadeIn delay={0.6}>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Profile Picture
                                    </label>
                                    <input type="file" name="profpic" accept="image/*"/>
                                </FadeIn>

                                <FadeIn delay={0.7}>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Your About Me
                                    </label>
                                    {/* <input name="aboutme" type="text" className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" required/> */}
                                    <textarea
                                    value={profileData.aboutme}
                                    name="aboutme"
                                    onChange={handleFormData}
                                    
                                    className="resize-none min-h-20 border border-gray-300 rounded p-2 // text-sm shadow appearance-none w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    />
                                </FadeIn>

                                <FadeIn delay={0.9}>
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
                                </FadeIn>

                                <FadeIn delay={1}>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Interests
                                    </label>
                                    <textarea
                                    value={profileData.interests}
                                    name="interests"
                                    onChange={handleFormData}
                                    maxLength={100}
                                    className="resize-none min-h-20 border border-gray-300 rounded p-2 // text-sm shadow appearance-none w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    />
                                </FadeIn>
                                
                                {/* <FadeIn delay={1}>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Socials
                                    </label>

                                    <div className="flex flex-col space-y-2">
                                        <div>
                                            <input type="text" name="website" placeholder="Website" onChange={handleFormData} className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                        </div>

                                        <div>
                                            <input type="text" name="socials" placeholder="Discord" onChange={handleFormData} className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                        </div>

                                        <div>
                                            <input type="text" name="socials" placeholder="Instagram" onChange={handleFormData} className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                        </div>

                                        <div>
                                            <input type="text" name="socials" placeholder="Twitter" onChange={handleFormData} className="text-sm shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                        </div>
                                    </div>
                                </FadeIn> */}
                                
                                <button type="submit" className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-150 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">Submit</button>
                            </div>
                        </form>
                    </div>
            </div>
        </FadeIn>
        </>

    );
}