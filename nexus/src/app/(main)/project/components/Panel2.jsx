import { createClient } from '@/utils/supabase/server';

import Image from 'next/image';

import Tag from '@/app/ui/components/Tag';
import Search from '@/app/(main)/home/components/search';

import {Avatar, AvatarGroup} from "@nextui-org/react";

import styles from "@/app/ui/styles.module.css";
import Default from '../../../../../public/images/default-jobs.jpg';

export default async function Panel2({ prjName }) {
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
        <div className="flex flex-col flex-shrink-0 w-[35rem] top-0 h-screen border border-blackLight overflow-y-scroll">
            <div className={`w-full bg-red-500 flex flex-shrink flex-grow flex-col overflow-y-scroll pl-5 pr-3 pt-5 ${styles.scroll}`}>
                <div className='flex flex-col'>
                    <Search/>   
                </div>
                <div className='px-4 flex flex-col space-y-4 mt-4 max-w-[25rem]'>
                    {/* Project Feed */}
                </div>
                <div className='w-full border-t border-t-blackLight py-4'/>
            </div>
        </div>
    );
}
