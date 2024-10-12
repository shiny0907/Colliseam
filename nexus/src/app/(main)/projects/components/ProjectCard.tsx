'use client'

import { createClient } from '@/utils/supabase/client'

import Link from 'next/link'
import { useState, useEffect } from 'react';

import Image from 'next/image';
import Tag from '@/app/ui/components/Tag';
import ProjectMembers from '@/app/(main)/projects/components/ProjectMembersAvatars';
import LinesEllipsis from "react-lines-ellipsis";


export default function ProjectCard({ name, owner, description, userMembers, tags, thumbnail_url, budget }: 
  { 
    name: string,
    owner: string, 
    description: string, 
    userMembers: any[], 
    tags: string[], 
    thumbnail_url: string, 
    budget: number 
  }) {

    if(description.length >= 130) {
      description = description.slice(0, 130) + '...'
    }

    console.log( 'Logs ' + name, owner, description, userMembers, tags, thumbnail_url, budget)


  const supabase = createClient()
  let [ownerUsername, setOwnerUsername] = useState('...')
  // let memberUsernames = []
  
  useEffect( () => {
    async function fetchUsers() {
      try{
        const { data: ownerData, error } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', owner)
        if(error) {
          console.error(error)
          throw error
        }
        // console.log('ownerData: ', ownerData)
        // console.log('ownerData.username: ', ownerData[0]?.username)

        ownerUsername = ownerData[0]?.username
        setOwnerUsername(ownerData[0]?.username)
        // console.log('ownerUsername: ', ownerUsername)
      } catch(error) {
        console.error(error)
      }
    }
    fetchUsers()
  }, [owner])


  
  
  return (
    <div className="flex flex-col text-white rounded-2xl max-w-[20rem] max-h-[30.2rem] border-blackLight border shrink-0 select-none">
      <div className='w-full max-w-full'>
        {thumbnail_url && (
          <Link href={`/project/${name}`} className='hover:cursor-pointer'>
            <Image 
              src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${thumbnail_url}`}
              alt={name} 
              width={400} 
              height={400} 
              layout="responsive" 
              objectFit="contain" 
              className='rounded-t-2xl' 
            />
          </Link>
        )}
        {!thumbnail_url && (
          <div className='w-full h-40 bg-blackLight rounded-t-3xl shimmer'>
            <p className='text-white text-center p-5'>No Thumbnail</p>
          </div>
        )

        }
      </div>

      <div className='p-5 flex flex-col max-w-full flex-grow'>
        <div className='flex flex-col'>
          <h1 className='text-xl font-bold text-white'>{name}</h1>
          <p className='text-base text-white opacity-75 font-medium'>{ownerUsername}</p>
        </div>
        <div className='flex flex-col text-sm flex-grow'>
          <div className='text-white opacity-75 pt-3'>
            <LinesEllipsis text={description} maxLine="3" ellipsis="..." trimRight basedOn="letters" />
          </div>
          <div className='flex flex-wrap pt-3 gap-1'>
              {tags?.map((tag, index) => (
              <Tag key={index} backgroundColor='blackLight' textColor='white' name={tag} link={'/'} className={''} />
              ))}
          </div>
        </div>
        <div className='flex w-full items-center mt-auto pt-3'>
            <div className='flex'>
              <ProjectMembers memberUsernames={userMembers} />
            </div>
            <div className='ml-auto'>
              <p>${budget}</p>
            </div>
        </div>
      </div>
    </div>
  );
}
