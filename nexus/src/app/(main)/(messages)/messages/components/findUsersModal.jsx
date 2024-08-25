'use client'
import Image from 'next/image'
import Link from 'next/link'    
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import {Autocomplete, AutocompleteItem, Avatar, Button} from "@nextui-org/react";
import { users } from './data';
import { SearchIcon } from './SearchIcon';
// import Autocomplete from './Autocomplete';

export default function FindUsersModal({ onClose }) {
    const router = useRouter();
    
    const log = () => {
        console.log("clicked");
    }

    return (
        <>
            <div className={`no-scrollbar w-full h-full top-0 flex items-center justify-center overflow-hidden`}>
                <div className="bg-black border border-blackLight overflow-hidden rounded-3xl w-80 h-96 p-3">
                    <div className='w-full h-full overflow-y-clip'>
                        {/* <input type="text" 
                            className="h-5 w-full text-white rounded-3xl bg-blackLight focus:outline-none border border-gray2  p-4 "
                        /> */}
                            <Autocomplete
                                classNames={{
                                    listboxWrapper: "h-full",
                                    selectorButton: "text-default-500"
                                  }}
                                color='white'
                                
                                defaultItems={users}
                                inputProps={{
                                    color: 'white',
                                    className: "text-white bg-blackLight rounded-3xl",
                                }}
                                listboxProps={{
                                    hideSelectedIcon: true,
                                    itemClasses: {
                                      base: [
                                        "h-full",
                                      ],
                                    },
                                  }}
                                aria-label="Select a username"
                                placeholder="Enter username"
                                startContent={<SearchIcon className="text-default-400" strokeWidth={2.5} size={20} />}
                                radius="full"
                                variant="bordered"
                                >
                                {(item) => (
                                    <AutocompleteItem key={item.id} textValue={item.name}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex gap-2 items-center">
                                                <Avatar alt={item.name} className="flex-shrink-0" size="sm" src={item.avatar} />
                                                <div className="flex flex-col">
                                                    <span className="text-small text-white">{item.name}</span>
                                                    <span className="text-tiny text-default-400 text-white">{item.team}</span>
                                                </div>
                                            </div>
                                            <Button
                                                onPress={log}
                                                className="bg-red-500 text-white border-small border-blackLight mr-0.5 font-medium shadow-small"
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
