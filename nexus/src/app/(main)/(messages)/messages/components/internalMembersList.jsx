'use client'
import { createClient } from '@/utils/supabase/client';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function MembersList() {
    const supabase = createClient();

    let pathname = usePathname();
    console.log("Pathname: " + pathname);
    let projectName = pathname.split("/")[3];

    const [usernames, setUsernames] = useState([]);
    const [avatars, setAvatars] = useState([]);
    const [members, setMembers] = useState([]);
    const [usernameAvatarUrl, setUsernameAvatarUrl] = useState([]);

    const fetchAvatarUrls = async (list_members) => {
        const urls = [];
        for (const userID of list_members) {
          try {
            const { data, error } = await supabase.from("profiles").select("avatar_url").eq("id", userID).single();
  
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

    const pairUsernamesWithAvatars = (usernames, avatars) => {
        const pairedData = usernames.map((username, index) => ({
            username,
            avatarUrl: avatars[index] || null, // Handle case where avatar might not exist
        }));
        setUsernameAvatarUrl(pairedData);
    };

    const getMembers = async () => {
        try{
            const { data: project, error } = await supabase
                .from('projects')
                .select('list_members')
                .eq('name', projectName)
                .single();
            if (error) {
                console.error(error);
                throw error;
            }
            console.log(project);
            
        
            let avatarUrls = await fetchAvatarUrls(project.list_members);
            setAvatars(avatarUrls);

            const fetchUsernames = async (list_members) => {
                const usernames = [];
                for (const userID of list_members) {
                    const { data: profileData, error: profileError } = await supabase
                        .from('profiles')
                        .select('username')
                        .eq('id', userID)
                        .single();
                    if (profileError) throw profileError;
                    if (profileData?.username) {
                        usernames.push(profileData.username);
                    }
                }
                return usernames;
            };
            const usernames = await fetchUsernames(project.list_members);
            setUsernames(usernames);
            
            // Pair usernames with avatars
            pairUsernamesWithAvatars(usernames, avatarUrls);

            setMembers(data);
        } catch (error){
            console.error(error);
        }
    }

    useEffect(() => {
        getMembers();
    }, [projectName]);

    return (
        <nav className="ml-auto p-5 sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col border-l border-l-blackLight bg-black text-white">
            <h1 className='text-xl font-bold'>Members</h1>
            <div className="flex space-y-2 w-full flex-col text-white">
                {usernameAvatarUrl.map(({ username, avatarUrl }, index) => (
                    <div key={index} className="flex items-center space-x-2">
                        {avatarUrl && (
                            <Image
                                width={`40`}
                                height={`40`}
                                className="rounded-full border-4 border-black"
                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`}
                            />
                        )}
                        <Link href={`/profile/${username}`} className='text-sm'>{username} {index == 0 && '- Owner'}</Link>
                    </div>
                ))}
            </div>
        </nav>
    )
}
