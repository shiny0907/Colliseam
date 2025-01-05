"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Autocomplete, AutocompleteItem, Avatar, Button } from "@nextui-org/react";
import { useInfiniteScroll } from "@nextui-org/use-infinite-scroll";
import { useProfilesList } from "./useProfilesList";
import { messageRegularUser } from "@/utils/processes/messageFunctions";

export default function FindUsersModal({ onClose }) {
    const supabase = createClient();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const { items, hasMore, isLoading, onLoadMore } = useProfilesList({ fetchDelay: 1500 });

    const messageUser = (user) => {
        console.log("clicked");
        goToCreateMessages(user);
    };

    const goToCreateMessages = async (username) => {
        try {
            let messageUser = await messageRegularUser(username);
            console.log("Message user backend function. Result:", messageUser[0]);
            if (messageUser) {
                console.log("Username", username);
                router.push(`/messages/u/${username}`);
                router.refresh();
            }
        } catch (error) {
            console.log(error);
        }
    };

    const [, scrollerRef] = useInfiniteScroll({
        hasMore,
        isEnabled: isOpen,
        shouldUseLoader: false, // We don't want to show the loader at the bottom of the list
        onLoadMore,
    });

    return (
        <>
            <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center overflow-hidden`}>
                <div className="h-[23.5rem] w-80 overflow-hidden rounded-2xl border border-blackLight bg-black p-5">
                    <div className="h-full w-full overflow-y-clip">
                        {/* <input type="text" 
                            className="h-5 w-full text-white rounded-3xl bg-blackLight focus:outline-none border border-gray2  p-4 "
                        /> */}
                        <Autocomplete
                            className="no-scrollbar"
                            scrollRef={scrollerRef}
                            isLoading={isLoading}
                            onOpenChange={setIsOpen}
                            // selectionMode="single"
                            classNames={{
                                listboxWrapper: "h-full text-white no-scrollbar",
                                selectorButton: "text-default-500",
                            }}
                            color="white"
                            defaultItems={items}
                            inputProps={{
                                color: "white",
                                className: "text-white bg-blackLight rounded-full",
                            }}
                            listboxProps={{
                                hideSelectedIcon: true,
                            }}
                            aria-label="Select a username"
                            placeholder="Search for a user"
                            radius="full"
                            variant="bordered"
                        >
                            {(item) => (
                                <AutocompleteItem key={item.id} textValue={item.username}>
                                    <div className="flex items-center justify-between text-white">
                                        <div className="flex items-center gap-2">
                                            <Avatar
                                                alt={item.username}
                                                className="size-10 flex-shrink-0 rounded-full"
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${item.avatar_url}`}
                                            />
                                            <div className="flex flex-col">
                                                <span className="text-base font-bold">{item.username}</span>
                                                <span className="text-sm font-semibold opacity-75">{item.aboutme.title}</span>
                                            </div>
                                        </div>
                                        <Button
                                            onPress={() => messageUser(item.username)}
                                            className="mr-0.5 rounded-full border-2 border-blackLight text-sm font-medium text-white hover:bg-blackLight"
                                        >
                                            Message
                                        </Button>
                                    </div>
                                </AutocompleteItem>
                            )}
                        </Autocomplete>
                    </div>
                    <div>{/* Results */}</div>
                </div>
            </div>
        </>
    );
}
