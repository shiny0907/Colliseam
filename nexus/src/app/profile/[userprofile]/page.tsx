'use client'

import styles from '@/app/ui/styles.module.css';
import LevelCard from "@/app/profile/components/Levelcard";
import AboutUserCard from "@/app/profile/components/Aboutusercard"
import AchievementsCard from "@/app/profile/components/AchievementsCard"
import { userExists } from '@/global/functionality/getdata'; // Import the function to fetch user by username
// import { useRouter } from 'next/router';
import ActualProfile from "./Profile";
import NotFound from "@/app/NotFound"
import { useEffect, useState } from 'react';


export default function ProfileDetails({ params }: { params: { userprofile: string } }) {
  const [userExistsState, setUserExistsState] = useState<boolean | null>(null);

  useEffect (() => {
    const checkExist = async () => {
      try {
        const userExistsResult = await userExists({ searchParam: params.userprofile });
        setUserExistsState(userExistsResult);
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
                    <div className="w-fit h-max ">
                    <img  className="w-auto h-auto rounded-full" alt={`${params.userprofile}'s profile picture`} src="https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg" />
                    </div>

                    {/* <AboutUserCard user={params.userprofile} /> */}

                    <div className="flex flex-col space-y w-fit h-max ">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">@{params.userprofile}</h1>
                    </div>
                    
                    <div>
                        <h1 className="text-xl font-semibold">About</h1>
                        <p className="text-lg">Hello! Welcome to my profile.</p>
                    </div>
                    
                    <div>
                        <h1 className="text-xl font-semibold">Interests</h1>
                        <p className="text-lg">I am a student at xyz High School, and in my freetime I work on websites.</p>
                    </div>

                    <div>
                        <h1 className="text-xl font-semibold">Socials</h1>
                        <div className="flex flex-col">
                        <div>
                            <p className="inline-block">Website: </p>
                        </div>
                        <div>
                            <p className="inline-block">Instagram</p>
                        </div>
                        </div>
                    </div>

                    </div>

                </div>
            </div>

            <div className={`grid grid-flow-row grid-cols-2 md:grid-cols-4 gap-4 p-2 w-full rounded-lg border-2 border-neutral-content`}>

                <div className="col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 h-max transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer">
                    <h1 className="w-full text-xl font-semibold">Courses</h1>
                    <h2 className="text-lg font-medium">Latest Course Taken</h2>
                    <p className={` text-base font-bold `}>First user</p> 
                </div>

                <LevelCard level={1} xp={1} xpNeeded={100} value={1} max={100} />
                
                <AchievementsCard latest="First user" />
                
            </div>
        
    </section>
  );
}
