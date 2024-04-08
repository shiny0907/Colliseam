'use client'
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react"
import { handleSpecificLoad } from "@/global/functionality/storing";
import { getProfileData } from "@/global/functionality/getdata";
import FadeIn from "@/app/ui/animations/FadeIn"
import axios from 'axios';




export default function Form(){
    const router = useRouter()

    const [profileData, setProfileData] = useState({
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
    });
    const [submitting, setSubmitting] = useState(false);
    let userInfo = {
        email: "",
        username: "",
    }
    // useEffect(() => {
        userInfo.username = handleSpecificLoad("username");
        userInfo.email = handleSpecificLoad('email');
        profileData.email = userInfo.email;
        profileData.username = userInfo.username;
    // }, []);

    const handleFormData = (e) => {
        if (e.target.name !== 'profpic') {
            setProfileData({
                ...profileData,
                [e.target.name]: e.target.value
            });
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          const imageData = reader.result;

          if(submitting === true){
            try {
                await axios.post('/api/uploadprflimg', { 
                    imageData: imageData,
                    username: profileData.username
                });
                console.log('Image uploaded successfully');
              } catch (error) {
                console.error('Error uploading image:', error);
              }
          }
        };
    
        if (file) {
          reader.readAsDataURL(file);
        }
      };
    


    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const about = await getProfileData({ searchParam: userInfo.username, param: 'aboutme' });
            if(about !== null) { // If the user has already set up their profile
                setSubmitting(true);
                const response = await fetch('/api/updateprofiledata', {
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
            } else { // If the user has not set up their profile yet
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
            }
        } catch (error) {
        console.error('There was a problem with your fetch operation:', error);
        }
    }

    


    return(
        <>
        <FadeIn delay={0.5}>
            <div className="min-h-screen flex items-center justify-center w-full dark:bg-gray-950">
                <div className="bg-white dark:bg-gray-900 shadow-md rounded-lg px-8 py-6 max-w-md">
                        <h1 className="text-2xl font-bold mb-4" suppressHydrationWarning>Setup your Profile {userInfo.username}</h1>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <FadeIn delay={0.6}>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Profile Picture
                                    </label>
                                    <input type="file" name="profpic" accept="image/*" onChange={handleImageUpload} />
                                    <div className="text-xs text-red-500 block">
                                        <b>DISCLAIMER: </b>The image you upload now will get uploaded to your profile immediately.
                                        If you dislike it, you can change it later.
                                    </div>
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