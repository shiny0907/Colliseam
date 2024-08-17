"use client";
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Link from 'next/link'
import Image from 'next/image'
import NexusLogo from '../../../../public/nexusbrand/nexuslogo.svg'


// Profile example
const Profile = {
    username: "",
    fullname: "",
    id: "",
    aboutme: "",
    website: "",
    avatarUrl: "",
    bannerUrl: "",
    points: 0,
    connections: [],
    postIDs: [],
    postsUpvoted: [],
    postsDownvoted: [],
    postsSaved: [],
    skills: [],
    availability: "",
    usersFollowing: [],
    followedBy: [],
    hours: 0,
    dateCreated: "",
}

export default function SetupProfile() {
  const router = useRouter()
  const supabase = createClient()

  const [user, setUser] = useState({
    id: "",
    username: "",
    full_name: "",
    avatar_url: "",
    website: "",
    aboutme: "",
    skills: [],
    uemail: "",
    banner_url: "",
    connections: [],
    availability: "",
    dateCreated: new Date(),
  })
  const [questionNumber, setQuestionNumber] = useState(1)
  const advanceQuestion = () => {
    setQuestionNumber(questionNumber + 1)
  }
  const gobackQuestion = () => {
    setQuestionNumber(questionNumber - 1)
  }

  const getBasicData = async () => {
    const { data:  {user}, error: userError } = await supabase.auth.getUser()
    if (userError) {
      console.log("Error fetching user data: ", userError.message)
    }
    setUser({
      ...user,
      id: user.id,
      uemail: user.email
    })
  }

  useEffect(() => {
    getBasicData()
  },[])

  return (
    <div className="h-screen w-screen overflow-hidden">
      <div className="h-full grid grid-cols-3 pt-12">
        <div className={`h-full col-span-2 p-5 text-white`}>
          <div className={`${questionNumber === 1 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <h1 className='text-3xl font-bold'>Welcome!</h1>
            <h2 className='text-base font-medium'>Let's get you set up.</h2>
            <button onClick={advanceQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Get Started</button>
          </div>

          <div className={`${questionNumber === 2 ? `visible 2` : `hidden 0`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Lets get you a username that everyone will recognize you by!</h1>
            </div>
            <h2 className='text-sm text-gray2 font-medium'>If you can't pick, we have some options.</h2>
            <input 
              type="text" 
              className='w-1/2 bg-blackLighter text-white font-semibold text-sm rounded-full px-4 py-2 mt-2 focus:outline-none' 
              placeholder='Username'
              onChange={(e) => setUser({...user, username: e.target.value})}
            />
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          <div className={`${questionNumber === 3 ? `visible 3` : `hidden 0`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Now tell us your Full Name.</h1>
            </div>
            <p className='text-sm text-gray2 font-medium'>Don't worry, your information is not sold to other companies!</p>
            <input 
              type="text"
              className='w-1/2 bg-blackLighter text-white font-semibold text-sm rounded-full px-4 py-2 mt-2 focus:outline-none' 
              placeholder='e.g. John Doe'
              onChange={(e) => setUser({...user, full_name: e.target.value})}
            />
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          <div className={`${questionNumber === 4 ? `visible 4` : `hidden 0`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>No profile is complete without a profile picture.</h1>
            </div>
            <p className='text-sm text-gray2 font-medium'>Choose something that represents <span className='font-bold underline'>you!</span></p>
            <input 
              type="text" 
              className='w-1/2 bg-blackLighter text-white font-semibold text-sm rounded-full px-4 py-2 mt-2 focus:outline-none' 
              placeholder='e.g. John Doe'
              onChange={(e) => setUser({...user, full_name: e.target.value})}
            />
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>


        </div>
        <div className="col-span-1 bg-neutral-400 rounded-l-3xl h-full">


        </div>

      </div>
      
    </div>
  );
}