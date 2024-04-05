'use client'
import { useState, useEffect } from 'react';
import { getProfileData } from '@/global/functionality/getdata';
import { handleSpecificLoad } from '@/global/functionality/storing';
// import {setProfileData} from '@/global/functionality/storing';
import ChngPRFL from "@/app/accounts/settings/components/ChngPRFL";
import ImageUploader from "@/app/accounts/settings/components/ImageUploader";

export default function ProfileSettings() {
    const [profileData, setProfileData] = useState({
        email: "",
        username: "",
        interests: "",
        aboutme: "",
    });

    let userInfo = {
        email: "",
        username: "",
    }

    useEffect(() => {
        async function fetchData() {
            try {
                const searchParam = handleSpecificLoad("username");
                const param = "aboutme";
                const aboutme = await getProfileData({ searchParam, param });

                const interests = await getProfileData({ searchParam, param: "interests" });
                profileData.interests = interests;
                setProfileData(prevData => ({ ...prevData, aboutme }));
                setProfileData(prevData => ({ ...prevData, interests }));
            } catch (error) {
                console.error("Error fetching profile data:", error);
            }
        }
        userInfo.email = handleSpecificLoad("email");
        userInfo.username = handleSpecificLoad("username");
        profileData.email = userInfo.email;
        profileData.username = userInfo.username;

        fetchData();
    }, []); // Empty dependency array to execute only once on mount

    const handleFormData = (e) => {
        setProfileData({
            ...profileData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmitAbt = async (e) => {
        e.preventDefault();
        
        try {
            const response = await fetch('/api/setprofiledata', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(profileData.aboutme)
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
    }

    const handleSubmitInt = async (e) => {
        e.preventDefault();
        
        try {
            const response = await fetch('/api/setprofiledata', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(profileData.interests)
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
    }

    return (
        <div className="h-full pl-4 pb-18">
            <h1 className='font-bold text-3xl'>Profile Settings</h1>
            <div className='flex flex-col space-y-10'>
                <div className="flex flex-col space-y-2">
                    <p className="text-lg">Change Profile Picture</p>
                    <ImageUploader />
                </div>

                <div className='flex flex-col md:flex-row md:space-x-14'>
                    <div className='flex flex-col space-2'>
                        <p className="text-lg">Update your About Me</p>
                        <form onSubmit={handleSubmitAbt} className='flex flex-col space-2'>
                            <textarea
                                name="aboutme"
                                onChange={handleFormData}
                                value={profileData.aboutme}
                                className="resize-none h-40 w-80 border border-gray-300 rounded p-2 text-sm shadow appearance-none py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            ></textarea>
                            <button type='submit' className="w-max bg-neutral-300 hover:bg-neutral-400 text-white font-bold py-2 px-4 rounded mt-2">Save</button>
                        </form>
                    </div>

                    <div className='flex flex-col space-2 '>
                        <p className="text-lg">Update your Interests</p>
                        <form onSubmit={handleSubmitInt} className='flex flex-col space-2'>
                            <textarea
                                name="interests"
                                onChange={handleFormData}
                                value={profileData.interests}
                                className="resize-none h-40 w-80 border border-gray-300 rounded p-2 text-sm shadow appearance-none py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            ></textarea>
                            <button type='submit' className="w-max bg-neutral-300 hover:bg-neutral-400 text-white font-bold py-2 px-4 rounded mt-2">Save</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
