'use client' 
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import {Autocomplete, AutocompleteItem, Avatar, Button} from "@nextui-org/react";
import {useInfiniteScroll} from "@nextui-org/use-infinite-scroll";
import { SearchIcon } from './SearchIcon';
import { useProfilesList } from './useProfilesList';

export default function FindUsersModal({ onClose }) {
    const supabase = createClient();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const {items, hasMore, isLoading, onLoadMore} = useProfilesList({fetchDelay: 1500});

    const messageUser = (user) => {
        console.log("clicked");
        goToCreateMessages(user)
    }

    async function goToCreateMessages(username) {
        const { data: { user }, error: userError} = await supabase.auth.getUser();
        try {
            const { data: profileData, error: profileError } = await supabase.from("profiles").select("id").eq("username", username);
            if (profileError) throw profileError;

            const { data, error } = await supabase
            .from("messages_list")
            .insert([
                {
                    id: user.id,
                    recipient_id: profileData[0].id,
                    blocked: false
                },
            ])
            .select();
            if (error) throw error;

            const { data: data2, error: error2 } = await supabase
            .from("messages_list")
            .insert([
                {
                    id: profileData[0].id,
                    recipient_id: user.id,
                    blocked: false
                }
            ])
            .select();
            if (error2) throw error2;



            router.push(`/messages/u/${username}`);
            router.refresh()
        } catch (error) {
          console.log(error);
        }
    }

    const [, scrollerRef] = useInfiniteScroll({
        hasMore,
        isEnabled: isOpen,
        shouldUseLoader: false, // We don't want to show the loader at the bottom of the list
        onLoadMore,
    });

    return (
        <>
            <div className={`no-scrollbar w-full h-full top-0 flex items-center justify-center overflow-hidden`}>
                <div className="bg-black border border-blackLight overflow-hidden rounded-3xl w-80 h-[23.5rem] p-3">
                    <div className='w-full h-full overflow-y-clip'>
                        {/* <input type="text" 
                            className="h-5 w-full text-white rounded-3xl bg-blackLight focus:outline-none border border-gray2  p-4 "
                        /> */}
                            <Autocomplete
                                className='no-scrollbar'
                                scrollRef={scrollerRef}
                                isLoading={isLoading}
                                onOpenChange={setIsOpen}
                                // selectionMode="single"
                                classNames={{
                                    listboxWrapper: "h-full text-white no-scrollbar",
                                    selectorButton: "text-default-500"
                                  }}
                                color='white'
                                
                                defaultItems={items}
                                inputProps={{
                                    color: 'white',
                                    className: "text-white bg-blackLight rounded-3xl",
                                }}
                                listboxProps={{
                                    hideSelectedIcon: true,
                                }}
                                aria-label="Select a username"
                                placeholder="Search for a user"
                                startContent={<SearchIcon className="text-white" strokeWidth={2.5} size={20} />}
                                radius="full"
                                variant="bordered"
                                >
                                {(item) => (
                                    <AutocompleteItem key={item.id} textValue={item.username}>
                                        <div className="flex justify-between items-center text-white">
                                            <div className="flex gap-2 items-center">
                                                <Avatar alt={item.username} className="flex-shrink-0" size="sm" 
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${item.avatar_url}`} 
                                                />
                                                <div className="flex flex-col">
                                                    <span className="text-small text-white">{item.username}</span>
                                                    <span className="text-sm text-gray2">{item.aboutme.title}</span>
                                                </div>
                                            </div>
                                            <Button
                                                onPress={() => messageUser(item.username)}
                                                className="text-sm text-white hover:bg-blackLight rounded-full border-2 border-blackLight mr-0.5 font-medium shadow-small"
                                            >
                                                Message
                                            </Button>
                                        </div>
                                    </AutocompleteItem>
                                )}
                            </Autocomplete>
                    </div>
                    <div>
                        {/* Results */}
                    </div>
                    
                </div>
            </div>
        </>
    );
}
