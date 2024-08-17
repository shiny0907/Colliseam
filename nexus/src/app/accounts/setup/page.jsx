"use client";
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import NexusLogo from '../../../../public/nexusbrand/nexuslogo.svg'
import { HiPlusSmall } from "react-icons/hi2";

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

  const avatarEntry = useRef(null);
  const [avatar, setAvatar] = useState(null);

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
  const [questionNumber, setQuestionNumber] = useState(0)
  const [error, setError] = useState(null)

  const validateQuestion = () => {
    setError(null);
    console.log("Validating question number:", questionNumber);
  
    switch (questionNumber) {
      case 0:
        return true
        break;
      case 1:
        if (user.username === "") {
          setError("Username cannot be empty");
          console.log("Validation failed: Username cannot be empty");
          return false;
        }
        break;
      case 2:
        if (user.full_name === "") {
          setError("Full name cannot be empty");
          console.log("Validation failed: Full name cannot be empty");
          return false;
        }
        break;
      case 3:
        if (avatar === null) {
          setError("Please upload an avatar");
          console.log("Validation failed: Please upload an avatar");
          return false;
        }
        break;
      case 4:
        if (user.website === "") {
          setError("Website cannot be empty");
          console.log("Validation failed: Website cannot be empty");
          return false;
        }
        break;
      case 5:
        if (user.aboutme === "") {
          setError("About me cannot be empty");
          console.log("Validation failed: About me cannot be empty");
          return false;
        }
        break;
      default:
        // Handle unexpected question numbers
        console.log("Unexpected question number: ", questionNumber);
        return false;
    }
    return true;
  };

  const advanceQuestion = () => {
    if (!validateQuestion()) {
      console.log("Validation failed. Not advancing.");
      return;
    }
    setQuestionNumber(prev => prev + 1);
  };

  const gobackQuestion = () => {
    setQuestionNumber(prev => prev - 1)
  }

  function newAvatarEntry() {
    const selectedFile = avatarEntry.current.files[0];
    setAvatar(selectedFile);
    console.log(selectedFile);
  }

  const getBasicData = async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError) {
      console.log("Error fetching user data: ", userError.message)
    }
    setUser({
      ...user,
      id: user.id,
      uemail: user.email
    })
  }

  const checkUser = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
    if (error) {
      console.log("Error fetching user data: ", error.message)
    }
    if (data.length > 0) {
      console.log("User already exists: ", data)
      setError("Username already exists")
    }
  }

  const createProfile = async () => {
    let fileExtension = avatar.name.split('.').pop()
    let filePath = `${user.id}-${Math.random()}.${fileExtension}`
    try {
      const { error: storageError } = await supabase
        .storage.from('avatars')
        .upload(filePath, avatar)
      if (storageError) {
        console.log("Error uploading avatar: ", storageError.message)
        throw storageError
      }

      const { error } = await supabase.from('profiles').update([
        {
          username: user.username,
          full_name: user.full_name,
          avatar_url: filePath,
          website: user.website,
          aboutme: user.aboutme,
          skills: user.skills,
          uemail: user.uemail,
          banner_url: user.banner_url,
          connections: user.connections,
          availability: user.availability,
          dateCreated: user.dateCreated,
        }
      ])
      if (error) {
        console.log("Error creating profile: ", error.message)
      }
      console.log("Profile created: ", data)
      router.push(`/profile/${user.username}`)
    } catch (error) {
      console.log("Error creating profile: ", error.message)
    }
  }

  useEffect(() => {
    getBasicData()
    return () => {
      setAvatar(null);
    };
  }, [])

  return (
    <div className="h-screen w-screen overflow-hidden">
      <div className="h-full grid grid-cols-3 pt-12">
        <div className={`h-full col-span-2 p-5 text-white`}>
          <div className={`${questionNumber === 0 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <h1 className='text-3xl font-bold'>Welcome!</h1>
            <h2 className='text-base font-medium'>Let's get you set up.</h2>
            <button onClick={advanceQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Get Started</button>
          </div>

          {/* Question 1 */}
          <div className={`${questionNumber === 1 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Lets get you a username that everyone will recognize you by!</h1>
            </div>
            <h2 className='text-sm text-gray2 font-medium'>If you can't pick, we have some options.</h2>
            <input 
              type="text"
              className='w-1/2 bg-blackLighter text-white font-semibold text-sm rounded-full px-4 py-2 mt-2 focus:outline-none' 
              placeholder='e.g. realSynced'
              onChange={(e) => setUser({...user, username: e.target.value})}
            />
            <p className='text-red-500 text-sm'>{error}</p>
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          {/* Question 2 */}
          <div className={`${questionNumber === 2 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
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
            <p className='text-red-500 text-sm'>{error}</p>
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          {/* Question 3 */}
          <div className={`${questionNumber === 3 ? `visible` : `hidden`} h-full grid grid-cols-2 grid-rows-3 justify-center`}>
            <div className='w-1/2 row-start-1 row-end-1 col-start-1 col-end-3'>
              <h1 className='text-3xl font-bold'>No profile is complete without a profile picture.</h1>
              <p className='text-sm text-gray2 font-medium'>Choose something that represents <span className='font-bold underline'>you!</span></p>
            </div>
            <div className=' row-start-2 row-end-2 col-start-1'>
              <label className="group inset-0 flex cursor-pointer items-center justify-center p-2 w-32 h-24">
                <div className="z-50 flex items-center justify-center rounded-full bg-primary p-1 transition-colors duration-300 ease-in-out hover:bg-gray2">
                  <HiPlusSmall className="text-3xl text-white" />
                </div>
                <input name="avatar" type="file" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} />
                <p className='text-red-500 text-sm'>{error}</p>
              </label>
            </div>
            <div className='row-start-2 col-start-2 col-end-3 h-52 w-52 rounded-full'>              
              {avatar && typeof avatar === "object" && (
                <img
                  src={URL.createObjectURL(avatar)}
                  alt="Uploaded Cover Page"
                  className="inset-0 z-10 h-52 w-52 rounded-full object-cover"
                  onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
                />
              )}
            </div>
            <div className='flex w-full space-x-2 row-start-3 col-start-1 col-end-3 '>
              <button onClick={gobackQuestion} className='w-max h-1/6 bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max h-1/6 bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          {/* Question 4 */}
          <div className={`${questionNumber === 4 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Alright. Now, share your website or portfolio with the world!</h1>
            </div>
            <p className='text-sm text-gray2 font-medium'>It's fine if you don't have one. We'll make one for you :)</p>
            <input 
              type="text"
              className='w-1/2 bg-blackLighter text-white font-semibold text-sm rounded-full px-4 py-2 mt-2 focus:outline-none' 
              placeholder='e.g. nexdev.org'
              onChange={(e) => setUser({...user, website: e.target.value})}
            />
            <p className='text-red-500 text-sm'>{error}</p>
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>

          {/* Question 5 */}
          <div className={`${questionNumber === 5 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Help us get to know you better.</h1>
            </div>
            <p className='text-sm text-gray2 font-medium'>Who are you? What are your hobbies?</p>
            <textarea
              type="text"
              className='no-scrollbar mt-2 w-1/2 px-4 py-2 border-blackLighter rounded-xl bg-blackLight outline-none text-white resize-none'
              rows={5}
              placeholder='e.g. I am a software developer who loves to code and build things. By night I am a musician who plays the guitar and sings. I also enjoy watching cat videos while eating pizza.'
              onChange={(e) => setUser({...user, aboutme: e.target.value})}
            />
            <p className='text-red-500 text-sm'>{error}</p>
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={advanceQuestion} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Continue</button>
            </div>
          </div>
          
          {/* Confirmation */}
          <div className={`${questionNumber === 6 ? `visible` : `hidden`} h-full flex flex-col justify-center`}>
            <div className='w-1/2'>
              <h1 className='text-3xl font-bold'>Happy with your responses?</h1>
            </div>
            <p className='text-sm text-gray2 font-medium'>Submit so we can begin creating your profile!</p>
            <div className='flex space-x-2'>
              <button onClick={gobackQuestion} className='w-max bg-white text-black font-semibold text-sm rounded-full px-4 py-2 mt-2'>Go back</button>
              <button onClick={createProfile} className='w-max bg-primary text-white font-semibold text-sm rounded-full px-4 py-2 mt-2'>Submit</button>
            </div>
          </div>
        </div>
        <div className="col-span-1 bg-neutral-400 rounded-l-3xl h-full">
          {/* Placeholder for additional content */}
        </div>
      </div>
    </div>
  );
}
