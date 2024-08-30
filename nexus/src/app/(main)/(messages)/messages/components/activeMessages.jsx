'use client'
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Search from "@/app/(main)/home/components/search";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import FindUsersModal from './findUsersModal'
// Icons
import MessagePlus from '../../../../../../public/icons/messages-square_plus.svg'

export default function ActiveMessages() {
    const supabase = createClient();
    const router = useRouter();
    let pathname = usePathname();
    // console.log(pathname);
    const [usersData, setUsersData] = useState([]);
    const [usersData2, setUsersData2] = useState([]);

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    // get the users you have sent messages to
    const getDMs1 = async () => {
        let user_ids = [];
        let users = [];

        const { data: {user}, error: userError } = await supabase.auth.getUser();
        if (userError) {
            console.error(userError);
            return;
        }

        const { data, error } = await supabase
            .from('messages_list')
            .select('*')
            .eq('id', user.id);
        if (error) {
            console.error(error);
            return;
        }

        if (data && data.length > 0) {
            user_ids = data.map((message) => message.recipient_id);
            // console.log('User_ids are: ' + user_ids);
        }

        for (const memb of user_ids) {
            try {
                const { data: userData, error: userError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', memb)
                    .single();
                if (userError) throw userError;

                if (userData) {
                    users.push(userData);
                }
            } catch (error) {
                console.error(error);
            }
        }        
        setUsersData(users);
    };

    // get the users that have sent you a message
    const getDMs2 = async () => {
        let user_ids = [];
        let users = [];

        const { data: {user}, error: userError } = await supabase.auth.getUser();
        if (userError) {
            console.error(userError);
            return;
        }

        const { data, error } = await supabase
            .from('messages_list')
            .select('*')
            .eq('recipient_id', user.id);
        if (error) {
            console.error(error);
            return;
        }

        if (data && data.length > 0) {
            user_ids = data.map((message) => message.id);
            console.log('User_ids are: ' + user_ids);
        }

        for (const memb of user_ids) {
            try {
                const { data: userData, error: userError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', memb)
                    .single();
                if (userError) throw userError;

                if (userData) {
                    users.push(userData);
                }
            } catch (error) {
                console.error(error);
            }
        }
        setUsersData2(users);
    };

    
    useEffect(() => {
        getDMs1(); // if you are the sender
        getDMs2(); // if you are the receiver
    }, []);

    return (<>
        <nav className="z-0 w-72 sticky top-0 flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
            <div className='flex flex-col text-white w-full'>
                <div className='w-full flex items-center justify-center border-b border-white/10 p-5 '>
                    <Search />
                </div>
                <div className='p-5 border-b border-white/10'>
                    <h1 className='text-xl font-bold'>Active</h1>
                </div>
                <div className='flex flex-col p-5'>
                    <div className='w-full flex'>
                        <h1 className='text-xl font-bold '>Messages</h1>
                        <button className='ml-auto' onClick={onOpen}>
                            <Image src={MessagePlus} width={20} height={20} className='ml-auto' />
                        </button>
                    </div>
                    <div className='flex flex-col space-y-2 mt-2'>
                        {usersData.map((user, index) => ( // if you are the sender
                            <Link key={index} href={`/messages/u/${user.username}`}>
                                <div className='flex items-center space-x-3 text-white hover:bg-blackLight p-3 rounded-xl'>
                                    <Image 
                                        width={40} 
                                        height={40} 
                                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
                                        className='size-10 rounded-full' 
                                    />
                                    <div className='grid grid-cols-3'>
                                        <div className='flex flex-col col-span-2'>
                                            <h1 className='text-base font-bold'>{user.username}</h1>
                                            <p>{/*Last message sent*/}</p>
                                        </div>
                                        <div className='col-span-1'>
                                            {/* Messages unread */}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                        {usersData2.map((user, index) => ( // if you are the receiver
                            <Link key={index} href={`/messages/u/${user.username}`}>
                                <div className='flex items-center space-x-3 text-white hover:bg-blackLight p-3 rounded-xl'>
                                    <Image 
                                        width={40} 
                                        height={40} 
                                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
                                        className='size-10 rounded-full' 
                                    />
                                    <div className='grid grid-cols-3'>
                                        <div className='flex flex-col col-span-2'>
                                            <h1 className='text-base font-bold'>{user.username}</h1>
                                            <p>{/*Last message sent*/}</p>
                                        </div>
                                        <div className='col-span-1'>
                                            {/* Messages unread */}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
       </nav>

       <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => 
                <FindUsersModal onClose={onClose} />
                }
            </ModalContent>
        </Modal>
    </>);
}
