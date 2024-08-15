'use client'

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, usePathname } from "next/navigation";
import {Avatar, AvatarGroup} from "@nextui-org/react";
import MemberActionsCard from './MemberActionsCard'
 

export default function MembersSettingsPage() {
    const router = useRouter();
    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]

    const supabase = createClient();

    const [members, setMembers] = useState([]);
    const [membersData, setMembersData] = useState([]);
    const [avatarUrls, setAvatarUrls] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    
    const getMembers = async () => {
        const { data: projectData, error: projectError } = await supabase
            .from('projects')
            .select('*')
            .eq('name', pathname)
        
        if (projectError) {
            console.error(projectError)
            return
        } else {
            // Get indivudual members data from profiles
            const users = []
            for (const memb of projectData[0].list_members) {
                try{
                    const { data: userData, error: userError } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', memb)
                    if(userError) throw userError

                    if(userData) {
                        users.push(userData[0])
                    }
                } catch (error) {
                    console.error(error)
                }
                setMembersData(users)
            }
            setMembers(projectData[0].list_members)
        }

        //  Get avatarurls
        const urls = [];
        for (const userID of members) {
            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('avatar_url')
                    .eq('id', userID)
                    .single();

                if (error) throw error;

                if (data?.avatar_url) {
                    urls.push(data.avatar_url);
                    // console.log(data.avatar_url);
                }
            } catch (error) {
                console.error(error);
            }
        }
        setAvatarUrls(urls);
    }

    useEffect(() => {
        getMembers()
    }, [])

    return (
        <div className="w-full grid grid-cols-3 text-white">
        <div className="h-full col-span-1 flex flex-col justify-center items-start p-8">
            <div className="mb-12">
                <h1 className="text-3xl font-bold">Members</h1>
                <p className="text-gray-500">Manage your project members.</p>
            </div>
            <div className="flex flex-col space-y-2">
                {/* <AvatarGroup isGrid> */}
                    {avatarUrls.map((url, index) => (
                        <Avatar size='sm' key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
                    ))}
                {/* </AvatarGroup> */}
            </div>
        </div>
            <div className="h-full col-span-2">
                {/* <MemberActionsCard /> */}
            </div>
        </div>
    );
}