'use client'

import { FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react"

import { handleSave } from "@/global/functionality/storing";



export default function Form(){
    const router = useRouter()
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const response = await signIn('credentials', {
          email: formData.get('email'),
          password: formData.get('password'),
          redirect: false,
        });
        
        
        // console.log({ response })
        // console.log("testt")

        if(!response?.error){
            router.push("/profile");
            router.refresh();
        }else{
            alert(response.error)
        }
    }


    return(

        <>
            <div className="min-h-screen flex items-center justify-center w-full dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md">
                        <h1 className="text-2xl font-bold mb-4">Setup your Profile</h1>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Profile Picture
                                </label>
                                <input type="file" accept="image/*"/>

                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Your About Me
                                </label>
                                <input name="aboutme" placeholder="Hi! My name is Jacque, and I like to eat bread." type="text" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>

                                <h2 className="text-2xl">Gender</h2>
                                {/* <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Gender
                                </label> */}

                                <input type="radio" id="male" name="gender" value="male" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                <label htmlFor="male" className="block text-gray-700 text-sm font-bold mb-2">
                                    Male
                                </label>

                                <input type="radio" id="female" name="gender" value="female" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                <label htmlFor="female" className="block text-gray-700 text-sm font-bold mb-2">
                                    Female
                                </label>

                                <input type="radio" id="nonbinary" name="gender" value="nonbinary" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                <label htmlFor="nonbinary" className="block text-gray-700 text-sm font-bold mb-2">
                                    Non-Binary
                                </label>

                                <input type="radio" id="prefnot" name="aboutme" value="prefnot" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>
                                <label htmlFor="prefnot" className="block text-gray-700 text-sm font-bold mb-2">
                                    Prefer Not to Say
                                </label>



                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Interests
                                    <div className="text-xl text-neutral-200">List your interests</div>
                                </label>
                                <input name="interests" placeholder="I'm interested in React, TypeScript, IoT and lifestyle!" type="text" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"/>

                                <button type="submit" className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-150 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">Login</button>
                            </div>
                        </form>
                    </div>
            </div>
        </>

    );
}