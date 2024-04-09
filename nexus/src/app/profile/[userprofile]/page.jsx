'use client'

import AboutUserCard from "@/app/profile/components/Aboutusercard"
import AchievementsCard from "@/app/profile/components/AchievementsCard"
import CoursesCard from "@/app/profile/components/Coursescard"
import LevelCard from "@/app/profile/components/Levelcard"; // Import the correct module for LevelCard component
import NotFound from "@/app/NotFound"
import ProfileDNE from "./ProfileDNE"
import CommunitiesIn from "@/app/profile/components/CommunitiesIn"
import { userExists } from '@/global/functionality/getdata'; // Import the function to fetch user by username
import { handleSpecificLoad } from "@/global/functionality/storing";
import { getProfileData } from "@/global/functionality/getdata";

import { useEffect, useState } from 'react';


export default function ProfileDetails({ params }) {
  const [userExistsState, setUserExistsState] = useState(null);
  const [profileExists, setProfileExists] = useState(null);
  const [prfl, setPrfl] = useState("https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg");

  useEffect (() => {
    const checkExist = async () => {
      try {
        if(handleSpecificLoad('username') === params.userprofile){
          const testAbout = await getProfileData({ searchParam: params.userprofile, param: 'aboutme' });
          if(testAbout === null){
            setProfileExists(false);
          } else {
            setUserExistsState(true);
          }
        } else if (handleSpecificLoad('username') !== params.userprofile){
          const userExistsResult = await userExists({ searchParam: params.userprofile });
          setUserExistsState(userExistsResult);
        }
      } catch (error) {
        console.error('Error fetching user from database:', error);
        // Handle error if necessary
      }
    }

    
    checkExist();
  }, [params.userprofile]);

  // Render profile details page if user exists
  if (userExistsState === false) {
    // User not found, redirect to not found page
    return <NotFound user={params.userprofile}/>;
  }
  if (profileExists === false) {
    // Profile not found, redirect to not found page for Profiles
    return <ProfileDNE user={params.userprofile}/>;
  } else {
    console.log("ProfileExists is null or exists.")
  }
  if (userExistsState === null) {
    // Loading state, you can render a loading spinner or message here
    return(
      <>
        <div className='flex justify-center items-center h-lvh'>
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </>
    )
  }


  // Render profile details page
  return (
    <section className="flex flex-row space-x-10 h-full py-12 px-12 ">
            
            <div className="flex flex-col bg-neutral-content p-4 rounded-lg w-80 h-1/3">
                <div className="flex flex-col space-y-4 w-fit h-max ">
                    
                    <AboutUserCard user={params.userprofile} interests="" bio="" />

                </div>
            </div>

            <div className={`grid grid-flow-row grid-cols-2 md:grid-cols-4 gap-4 p-2 w-full h-96 rounded-lg border-2 border-neutral-content`}>

                <CommunitiesIn user={params.userprofile} />

                <CoursesCard courses="HTML" latest="HTML" />

                <AchievementsCard latest="First user" />

                <LevelCard level={1} xp={1} xpNeeded={100} value={1} max={100} />
                
                
                
            </div>
        
    </section>
  );
}
