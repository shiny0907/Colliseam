'use client'
import { useCallback, useState, useEffect } from 'react'
import { RiArrowRightLine, RiArrowLeftLine } from "react-icons/ri";
import {generateUsername} from 'unique-username-generator'
import { useRouter } from "next/navigation";
import { createClient } from '@/utils/supabase/client'
import Avatar from "@/app/accounts/settings/components/avatar"
import AvatarPic from "@/app/accounts/settings/components/AvatarPic"
import styles from './styles.modules.css'
import './Setup.css'

// Generate random username: https://www.npmjs.com/package/unique-username-generator

export default function SetupProfile() {
    const router = useRouter();
    const [fullname, setFullname] = useState(null);
    const [website, setWebsite] = useState(null);
    let userrname = generateUsername("", 0, 10);
    const [username, setUsername] = useState(userrname ? userrname : null);
    const [avatar_url, setAvatarUrl] = useState(null)

    const [start, setStart] = useState(true);
    const [cont1, setCont1] = useState(false);
    const [cont2, setCont2] = useState(false);
    const [cont3, setCont3] = useState(false);
    const [cont4, setCont4] = useState(false);
    const [userId, setUserId] = useState(null);
    const [loading, setLoading] = useState(true)

    const handleFullnameChange = (event) => {
        setFullname(event.target.value);
    }
    
    const handleUsernameChange = (event) => {
        setUsername(event.target.value);
    }
    
    const handleWebsiteChange = (event) => {
        setWebsite(event.target.value);
    }

    

    
    const finished = () => {
        updateProfile({ fullname, username, website, avatar_url })
        router.push('/home');
        router.refresh();
    }

    const supabase = createClient()

    const getProfile = useCallback(async () => {
        try {
          const { data: {user}, error } = await supabase.auth.getUser()
        //   const { data, error, status } = await supabase
        //     .from('profiles')
        //     .select(`avatar_url`)
        //     .eq('id', user?.id)
        //     .single()
    
          if (error) {
            throw error
          }
    
          if (user) {
            // alert("User id: " + user?.id)
            setUserId(user?.id)
          }
        } catch (error) {
          alert('Error loading user data!')
          alert('Error: ' + error.message)
        } finally {
          setLoading(false)
        }
      }, [supabase])

      useEffect( () => {
        const signedIn = async () => {
            let { data: profiles, error } = await supabase
            .from('profiles')
            .select('username')

            if(error){
                alert('Error fetching profiles ' + error.message)
                console.log(error)
            }

            if(profiles[0].username === 'NULL') {
                // router.push('/home')
                alert(profiles[0].username)
                console.log('User doesnt have profile.')
            } else {
                // console.log('No profiles found')
                alert(`You already have a profile! ${profiles[0].username}`)
                router.push('/home')
                router.refresh()
            }
        }
        signedIn()
        getProfile()
    }, [getProfile])


    

    async function updateProfile({ username, website, avatar_url }) {
        try {
          setLoading(true)

          const { data: {user} } = await supabase.auth.getUser()
    
          const { error } = await supabase.from('profiles').upsert({
            id: user?.id,
            full_name: fullname,
            username,
            website,
            avatar_url,
            updated_at: new Date().toISOString(),
          })
          if (error) throw error
          alert('Profile updated!')
        } catch (error) {
          alert('Error updating the data!')
          setErrorr(error.message)
        } finally {
          setLoading(false)
        }
      }

    return (
        <div className='p-24 h-full flex flex-col overflow-y-hidden'>
            <div className=' overflow-y-hidden flex flex-col space-y-12 items-center '>
                <div className='flex flex-col items-center'>
                    <h1 className='text-4xl font-bold '>Setup Profile</h1>
                    <p>Let's get your profile set up.</p>
                </div>


                <div className={` ${start === true ? `${styles.visible} visible -translate-y-10 ` : ` hidden`} transition-all ease-in-out duration-300 w-1/4 flex flex-col space-y-3 items-center p-4 font-semibold bg-neutral-50 border-2 border-gray-200 rounded-lg`}>
                    <p className='text-xl'>Ready?</p>
                    <button onClick={ () => {setStart(false) ; setCont1(true)}}
                        className={`flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                        transition-all ease-in-out duration-300
                        hover:scale-110
                        shimmer
                        `}
                    >Let's Begin <RiArrowRightLine /></button>
                </div>



                <div className={` ${cont1 === true ? `${styles.visible} visible transition-all ease-in-out duration-300 -translate-y-10 ` : ` hidden`} transition-all ease-in-out duration-300 w-2/5 flex flex-col space-y-3 items-center p-4 font-semibold bg-neutral-50 border-2 border-gray-200 rounded-lg`}>
                    <p className='font-semibold text-xl'>First of all, what's your name?</p>
                    <input type="text" placeholder="Full Name"
                    value={fullname} onChange={handleFullnameChange}
                    className='w-full p-2 border-2 border-gray-200 rounded-lg'
                    />
                    <div className='flex space-x-4'>
                        <button onClick={ () => {setCont1(false) ; setCont2(true)}}
                            className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                            transition-all ease-in-out duration-300
                            hover:scale-110
                            shimmer
                            '
                        >Continue <RiArrowRightLine /></button>

                        
                    </div>
                </div>

                <div className={`${cont2 === true ? `${styles.visible} visible ` : ` hidden`} transition-all ease-in-out duration-300 w-2/5 flex flex-col space-y-3 items-center p-4 font-semibold bg-neutral-50 border-2 border-gray-200 rounded-lg`}>
                    <p className='font-semibold text-xl'>Next, pick a username!</p>
                    <button className='font-medium text-lg text-neutral-500 bg-gray-200 p-1 rounded-lg'
                        onClick={ () => setUsername(generateUsername("", 0, 10))}
                    >Or let us pick for you!</button>
                    <input type="text-" placeholder="Username" 
                    value={username ? username : ''} onChange={handleUsernameChange}
                    className='w-full p-2 border-2 border-gray-200 rounded-lg'
                    />
                    <div className='flex space-x-4'>
                        <button onClick={ () => {setCont1(true) ; setCont2(false)}}
                                className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                                transition-all ease-in-out duration-300
                                hover:scale-110
                                shimmer
                                '
                        ><RiArrowLeftLine /> <span></span> Back </button>
                        
                        <button onClick={ () => {setCont2(false) ;setCont3(true)}}
                            className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                            transition-all ease-in-out duration-300
                            hover:scale-110
                            shimmer
                            '
                        >Continue <span></span> <RiArrowRightLine /></button>
                    </div>

                    
                </div>

                <div className={`${cont3 === true ? `${styles.visible} visible ` : ` hidden`} transition-all ease-in-out duration-300 w-2/5 flex flex-col space-y-3 items-center p-4 font-semibold bg-neutral-50 border-2 border-gray-200 rounded-lg` }>
                    <p className='font-semibold text-xl'>Last but not least, what's your website?</p>
                    <p className='font-medium text-lg'>It's fine if you don't have one.</p>
                    <input type="text" placeholder="Website"
                    value={website} onChange={handleWebsiteChange}
                    className='w-full p-2 border-2 border-gray-200 rounded-lg'
                    />
                    <div className='flex space-x-4'>
                        <button onClick={ () => {setCont2(true) ; setCont3(false)}}
                            className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                            transition-all ease-in-out duration-300
                            hover:scale-110
                            shimmer
                            '
                        ><RiArrowLeftLine /> <span></span> Back  </button>

                        <button onClick={ () => {setCont3(false) ; setCont4(true)}}
                            className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                            transition-all ease-in-out duration-300
                            hover:scale-110
                            shimmer
                            '
                        >Continue <span></span> <RiArrowRightLine /></button>
                    </div>
                </div>

                <div className={` ${cont4 === true ? ` visible ` : ` hidden`} transition-all ease-in-out duration-300 w-2/4 flex flex-col space-y-3 items-center p-4 font-semibold bg-neutral-50 border-2 border-gray-200 rounded-lg`}>
                    <p className='font-semibold text-xl'>Finally, lets get you a profile picture</p>
                    {/* <input type="file" /> */}

                    <Avatar uid={userId ?? null} 
                        url={avatar_url} 
                        size={150}
                        onUpload={(url) => { setAvatarUrl(url)}}
    
                    />


                    <div className='flex space-x-4'>

                        <button onClick={ () => {setCont3(true) ; setCont4(false)}}
                                className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                                transition-all ease-in-out duration-300
                                hover:scale-110
                                shimmer
                                '
                            ><RiArrowLeftLine /> <span></span> Back  </button>



                        <button onClick={finished}
                            className='flex items-center space-x-2 bg-gray-200 border-2 p-2 rounded-lg
                            transition-all ease-in-out duration-300
                            hover:scale-110
                            shimmer
                            '
                            
                        >Finish <span></span> <RiArrowRightLine /></button>

                    </div>
                </div>
            </div>
        </div>
    )
}