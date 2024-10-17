'use client'
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
export default function ConvertUserInfo({user_id, username, className}){
    const supabase = createClient();
    const [user, setUser] = useState(null);

    const getUser = async () => {
        try{
            if(user_id){
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user_id);
                if(profileError) throw profileError;
                setUser(profileData[0]);
            } else if(username){
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('username', username);
                if(profileError) throw profileError;
                setUser(profileData[0]);
            }
        }catch (error){
            console.error(error);
        }
    }

    useEffect(() => {
        getUser();
    }, []);

    return (
        <>
            {user_id && user && (
                <div className='flex space-x-2 items-center'>
                    <Image
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
                        alt={user.username}
                        width={40}
                        height={40}
                        className='rounded-full size-10'
                    />
                    <p className={`${className} text-white`}>{user.username}</p>
                </div>
            )}
        </>
    )
}