import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';

import Search from "@/app/(main)/home/components/search";



export default async function ActiveMessages() {
    let activeMessages = []
    const supabase = createClient();
    
    
    // Change name of database thing --> messages_info to active_messages & inactive_messages
    const getMembers = async () => {
        const { data, error } = await supabase
            .from('active_messages')
            .select('*')
            .eq('user_id', false);
        
        if (error) {
            console.error(error)
            return
        } else {
            // Get indivudual members data from profiles
            const users = []
            for (const memb of data.recipient_ids) {
                try {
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
    
    if (error) console.log('Error fetching active messages: ', error.message);
    activeMessages = data;

    // Make a function that uses the user id's to get the usernames and profile pictures.

    return (
        <nav className=" z-0 p-5 w-60 sticky top-0 flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
            <div className='flex flex-col space-y-2 text-white w-full'>
                <Search />
                <div className='border border-y border-blackLighter w-full' />
                <div className='p-5'>
                    <h1 className='text-2xl font-bold'>Active</h1>
                </div>
                <div className='flex flex-col p-5'>
                    <h1 className='text-2xl font-bold'>Messages</h1>
                    <div className='flex flex-col space-y-2'>
                        {activeMessages.map((message, index) => {
                            return (
                                <Link href={`/messages/${message.id}`}>
                                    <div key={index} className='flex items-center space-x-2'>
                                        <img src={message.profile_picture} className='w-10 h-10 rounded-full' />
                                        <h1 className='text-lg font-bold'>{message.username}</h1>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
                
            </div>
        </nav>
    );
}