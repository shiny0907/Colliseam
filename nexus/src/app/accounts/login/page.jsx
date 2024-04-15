'use client'

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react"
import { handleSave } from "@/global/functionality/storing";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"


export default function LoginPage(){
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const supabase = createClientComponentClient();

    useEffect(() => {
      async function getUser(){
          const {data: {user}} = await supabase.auth.getUser()
          setUser(user)
          // console.log("User is: " + user.email)
          setLoading(false)
      }
      getUser();
  }, [])


    const handleSignUp = async () => {
      const {data, error} = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`
        }
      });
      setUser(data.user)
      router.refresh();
      setEmail('')
      setPassword('')
    }
    

    const handleSignIn = async () => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      })
      setUser(data.user)
      router.refresh();
      setEmail('')
      setPassword('')
    }
    console.log("User is: " + user)

    const handleLogout = async () => {
      await supabase.auth.signOut({ scope: 'local'});
      router.refresh();
      setUser(null)
    }

    console.log("Loading: " + loading)

    if(loading){
      return <h1>Loading...</h1>
    }

    if(user) {
      return (
        <div className="flex justify-center items-center min-h-screen">
          <div className="flex flex-col space-y-2 justify-center">
            <h1 className="text-4xl font-bold ">You're already <span className="underline">logged in</span>.</h1>
            <div className="flex flex-row justify-center space-x-4">
              <button className=" p-2 text-xl font-semibold text-white bg-gray-400 border-2 rounded-xl transition duration-100 hover:scale-95">Visit Profile</button>
              <button className=" p-2 text-xl font-semibold text-white bg-neutral-400 border-2 rounded-xl transition duration-100 hover:scale-95">Visit Courses</button>
            </div>
            <button onClick={handleLogout} className=" p-2 text-xl font-semibold text-white bg-red-500 rounded-xl transition duration-100 hover:scale-105">Sign Out</button>
          </div>
        </div>
      )
    }

    // const [errors, setErrors] = useState({
    //   email: null,
    // });


        

      // function handleChangeError(e: { target: { name: any; value: any; }; }){
      //   setInputFields({ ...inputFields, [e.target.name]: e.target.value });
      // }

      // const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
      //   e.preventDefault();
      //   const formData = new FormData(e.currentTarget);

      //   const response = await signIn('credentials', {
      //     email: formData.get('email'),
      //     password: formData.get('password'),
      //     redirect: false,
      //   });
      
      //   const username = async () => {
      //     try {
      //       const email = encodeURIComponent(formData.get('email') as string);
      //       const response = await fetch(`/api/userdata?email=${email}`);
      //       const data = await response.json();
      //       console.log(data);
      //       return data.result.rows[0].username;
      //     } catch (error) {
      //       console.error('There was a problem with the fetch operation:', error);
      //       throw error; // Rethrow the error for proper handling
      //     }
      //   };
      
      //   try {
      //     const getusername = await username();
      //     if (!response?.error) {
      //       handleSave(inputFields.email, getusername);
      //       router.push(`/profile/${getusername}`);
      //       router.refresh();
      //     } else {
      //       alert(response.error);
      //     }
      //   } catch (error) {
      //     console.error('An error occurred while retrieving username:', error);
      //     // Handle the error appropriately
      //   }
      // };


    return(
        <>
            <div className="min-h-screen flex items-center justify-center dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md overflow-y-hidden">
                        <h1 className="text-2xl font-bold mb-4">Login</h1>
                        {/* <form onSubmit={handleSubmit}> */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Email
                                </label>
                                <input 
                                  type="email" 
                                  name="email" 
                                  value={email} 
                                  onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" 
                                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"
                                />

                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Password
                                </label>
                                <input 
                                  type="password"
                                  name="password"
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}  
                                  placeholder="password123" 
                                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-slate-500"/>
                                
                                <a href="/accounts/signup" className="text-blue-500 hover:underline">Not a member?</a>
                                <button onClick={handleSignUp} className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-100 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">Sign up</button>
                                <button onClick={handleSignIn} className="mt-4 justify-center w-full bg-slate-500 transition-colors duration-100 ease-in-out hover:bg-slate-700 text-white font-bold py-2 px-4 rounded hover:cursor-pointer">Login</button>
                            </div>
                        {/* </form> */}
                    </div>
            </div>
        </>

    );
}