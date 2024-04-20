'use client'
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AvatarPic from '@/app/accounts/settings/components/AvatarPic';

export default function AboutUserCard({username, userid, url, about, website}) {
    
    
    return(
          <div className="flex flex-col space-y-4 w-full h-max ">

              <div className="ml-2 w-full flex justify-center ">
                <AvatarPic 
                  className="rounded-full select-none" 
                  // alt={`${username}'s profile picture`}
                  url = {url}
                  uid={userid ?? null}
                  size={200}
                
                />
              </div>

              <div className="flex flex-col space-y w-fit h-max ">
                <div>
                  <h1 className="text-2xl font-bold mb-2">@{username}</h1>
                </div>
                
                <div>
                  <h1 className="text-xl font-semibold">About</h1>
                  {/* <p className="text-lg">{about}</p> */}
                </div>
                <div>
                  <h1 className="text-xl font-semibold">Website</h1>
                  <Link href={`https://${website}`} target="_blank" className="text-lg">{website}</Link>
                </div>
                
                {/* <div>
                  <h1 className="text-xl font-semibold">Interests</h1>
                  <p className="text-lg">{interests}</p>
                </div> */}
              </div>

          </div>
    )
}