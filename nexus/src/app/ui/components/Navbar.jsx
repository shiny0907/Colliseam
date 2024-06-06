'use client'
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

import LoggedIn from "@/app/ui/user-session/logged-in";
import { createClient } from "@/utils/supabase/client";

import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogo.svg";
import { IoIosMenu } from "react-icons/io";


const supabase = createClient();

export default function Navbar({ uid, user}) {
  const [visible, setVisible] = useState(true);
  const pathname = usePathname();

  const restrictNavbar = ["/accounts/login", "/accounts/signup", "/accounts/settings"];


  const [userInfo, setUserInfo] = useState({
    email: '',
    signedIn: false,
    error: null
  });

  const getUserInfo = async () => {

    const checkSession = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const { data: { session }, error } = await supabase.auth.getSession()
    
      if (error) {
        console.error('Error getting session:', error)
        return false
      }
    
      if (session) {
        
        return true
      } else {
        console.log('No user is logged in.')
        return false
      }
    }
    

    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      let session = await checkSession();
      if (session) {
        setUserInfo({
          email: user?.email,
          signedIn: true,
          error: null
        });
        console.log("User email is this: " + user?.email);
        console.log("User is signed in: " + true);
      
        if (error) {
          throw error;
        }
      }
    } catch (error) {
      setUserInfo({
        email: '',
        signedIn: false,
        error: error.message
      });
      alert('Error with getting user in navbar: ' + error.message);
      console.log('Error with getting user in navbar: ' + error.message);
    }
  };

  useEffect(() => {
    getUserInfo();

    if (restrictNavbar.includes(pathname)) {
      setVisible(false);
    } else {
      setVisible(true);
    }
  }, [pathname]);

  

  // if (userInfo.signedIn === true) {
  //   console.log("User email is: " + userInfo.email);
  // }

  return (
    visible && (
      <div className="bg-[#ffffff] px-4 z-40 navbar flex fixed top-0 justify-between font-bold h-16 border-b-[#1e1e1e] border-t-0 border-opacity-10 border-[1px] border-x-0" suppressHydrationWarning>
        <IoIosMenu className="md:hidden text-3xl text-black cursor-pointer" />
        <div className="flex-0 items-center justify-center md:justify-start">
          <Link
            className="flex w-1/2 bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold items-center ml-2"
            href={userInfo.signedIn === true ? "/home" : "/"}
          >
            <Image src={NexusLogoWebp} width={275} height={250} alt="" />
          </Link>
        </div>
        <div className="hidden md:flex flex-1 ml-auto space-x-6 text-sm text-black font-bold justify-end mr-6">
          <div className="dropdown ">
            <div tabIndex={0} role="button" className="text-sm m-1">
              Learn
            </div>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB] rounded-box w-max">
              <li>
                <Link href="/learn" className="flex flex-col -space-y-2 w-full">
                  <p className="w-full">Courses</p>
                  <p className="text-neutral-400">Tools for Web Developers</p>
                </Link>
              </li>
              <li>
                <Link href="/learn/solo" className="flex flex-col -space-y-2 w-full">
                  <p className="w-full">Solo Learn</p>
                  <p className="w-full text-neutral-400">Self-paced doc-style courses.</p>
                </Link>
              </li>
            </ul>
          </div>

          <div className="">
            <Link className="text-sm m-1" href="/jobs">
              Jobs
            </Link>
          </div>

          <div className="dropdown">
            <div tabIndex={0} role="button" className="text-sm m-1">
              Tools
            </div>
            <ul
              tabIndex={0}
              className="dropdown-content z-[1] menu p-2 -translate-x-18 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB] rounded-box w-max"
            >
              <li>
                <Link href="/learn" className="flex flex-col -space-y-2 w-max">
                  <p className="w-full">Web Dev</p>
                  <p className="text-neutral-400">Tools for Web Developers</p>
                </Link>
              </li>
              <li>
                <Link href="/learn" className="flex flex-col -space-y-2 w-max">
                  <p className="w-full">Web Design</p>
                  <p className="text-neutral-400">Tools for Web Design</p>
                </Link>
              </li>
            </ul>
          </div>
          <div className="dropdown">
            <div tabIndex={0} role="button" className="text-sm m-1">
              Creators
            </div>
            <ul
              tabIndex={0}
              className="dropdown-content z-[1] menu p-2 -translate-x-20 shadow outline-none outline-[#E4E9ED] bg-[#E2E7EB] rounded-box w-max"
            >
              <li>
                <Link href="/creator/become-a-creator" className="flex flex-col -space-y-2 w-full">
                  <p className="w-full">Become a Creator</p>
                  <p className="text-neutral-400">
                    Tools for future prospects
                    <br /> and what it takes.
                  </p>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {userInfo.signedIn !== true && (
          <div className="ml-auto">
            <Link className="text-sm py-2.5 px-5 bg-primary rounded-full text-white" href="/accounts/signup">
              Get Started
            </Link>
          </div>
        )}

        {userInfo.signedIn === true && <LoggedIn user={user} uid={uid} />}
      </div>
    )
  );
}
