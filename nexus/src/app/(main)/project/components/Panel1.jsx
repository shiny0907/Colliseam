import { createClient } from '@/utils/supabase/server';

import Image from 'next/image';

import Tag from '@/app/ui/components/Tag';
import {Avatar, AvatarGroup} from "@nextui-org/react";

import styles from "@/app/ui/styles.module.css";
import Default from '../../../../../public/images/default-jobs.jpg';
import Cursor from '../../../../../public/icons/project-cursor.svg'

import { replaceSpaces, replaceUnderscores } from '@/utils/importantfunctions2'

export default async function Panel1({ prjName }) {
    const supabase = createClient();
    let project = {
        id: '',
        created_at: '',
        name: '',
        description: '',
        thumbnail_url: 'thumbnail.png',
        owner: '',
        list_members: [],
        looking_for: '',
        budget: 0,
        tags: [],
        avatar_url: 'avatar.png'
    };
    let avatarUrls = [];

    try {
        const { data: projectData, error: projectError } = await supabase
            .from('projects')
            .select('*')
            .eq('name', prjName);

        if (projectError) throw projectError;

        project = projectData[0];
        project.name = replaceUnderscores(project.name);

        const fetchAvatarUrls = async (list_members) => {
            const urls = [];
            for (const userID of list_members) {
                try {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('avatar_url')
                        .eq('id', userID)
                        .single();

                    if (error) throw error;

                    if (data?.avatar_url) {
                        urls.push(data.avatar_url);
                    }
                } catch (error) {
                    console.error(error);
                }
            }
            return urls;
        };

        avatarUrls = await fetchAvatarUrls(project.list_members);

    } catch (error) {
        console.error(error);
    }

    return (
        <div className="flex flex-col flex-shrink-0 w-[25rem] top-0 h-screen border border-blackLight overflow-y-scroll">
            <div className='flex flex-col'>
                <div className='flex flex-col'>
                    <Image
                        width={`400`}
                        height={`400`}
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.thumbnail_url}`}
                    />
                    <div className='flex'>
                        <Image
                            width={`100`} 
                            height={`100`} className='rounded-full border-black border-4 ml-6 -mt-14' 
                            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.avatar_url}`}
                        />
                        <h1 className='text-xl text-white font-bold mt-2 ml-2'>{project.name}</h1>
                    </div>
                </div>
            </div>
            <div className='px-4 flex flex-col space-y-4 mt-4 max-w-[25rem]'>
                <div className='flex flex-col'>
                    <h1 className='text-lg font-semibold text-white'>About</h1>
                    <p className='text-base font-medium text-gray2 leading-tight'>{project.description}</p>
                </div>

                <div className='flex flex-col space-y-2'>
                    <h1 className='text-lg font-semibold text-white'>Tags</h1>
                    <div className='flex flex-wrap gap-2'>
                        {project.tags.map((tag, index) => (
                            <Tag key={index} name={tag} backgroundColor='blackLight' textColor='white' className={`font-medium`} />
                        ))}
                    </div>
                    <div className='flex space-x-3 items-center'>
                        <button className='w-5/6  border border-gray2 px-4 py-2 rounded-full transition-colors duration-300 ease-in-out hover:bg-gray2'>
                            {/* <Image href={Cursor} width={40} height={40} alt='cursor' /> */}
                            <h1 className='text-white font-semibold'>Request to Join</h1>
                        </button>
                        <button className="w-1/12 text-white font-semibold border border-gray2 flex items-center justify-center py-2 px-5 rounded-full transition-colors duration-300 ease-in-out hover:bg-gray2">...</button>
                    </div>
                </div>

                <div className='flex flex-col space-y-2'>
                    <h1 className='text-lg font-semibold text-white'>Members <span className='text-gray2'>{project.list_members.length}</span> </h1>
                    <div className='flex flex-wrap gap-2'>
                        <AvatarGroup max={50} isGrid>
                            {avatarUrls.map((url, index) => (
                                <Avatar size='md' key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
                            ))}
                        </AvatarGroup>
                    </div>
                </div>
                
                <p className='text-lg text-white'>{project.budget}</p>
            </div>
            <div className='w-full border-t border-t-blackLight py-4'/>
        </div>
    );
}
