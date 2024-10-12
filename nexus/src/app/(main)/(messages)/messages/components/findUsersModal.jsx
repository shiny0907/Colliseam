"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Autocomplete, AutocompleteItem, Avatar, Button } from "@nextui-org/react";
import { useInfiniteScroll } from "@nextui-org/use-infinite-scroll";
import { useProfilesList } from "./useProfilesList";

export default function FindUsersModal({ onClose }) {
  const supabase = createClient();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { items, hasMore, isLoading, onLoadMore } = useProfilesList({ fetchDelay: 1500 });

  const messageUser = (user) => {
    console.log("clicked");
    goToCreateMessages(user);
  };

  async function checkMessagesList(userID) {
    const { data: messageInfos, error } = await supabase
      .from("messages_list")
      .select("id");
    if (error) {
      throw error;
    }
    
    const hasMessageList = messageInfos.some(messageInfo => messageInfo.id === userID);
    console.log(hasMessageList ? "User has message list" : "User does not have message list");
    return hasMessageList;
  }

  async function addMessageList(userID, recipientID) {
    try {
      // const newValue = JSON.stringify({ [recipientID.toString()]: { blocked: false, created_At: new Date().toISOString() } });
      const { data, error } = await supabase.rpc("append_to_message_list", {
        sender_id: userID.toString(),
        recipient_id: recipientID.toString() // Ensure this is the correct type
      }); // Ensure the types match the expected RPC signature
      if (error) throw error;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function createMessageList(userID, recipientID) {
    try {
        const { data, error } = await supabase.rpc("insert_message_list", {
          sender_id: userID.toString(),
          recipient_id: recipientID.toString()
        });
        if (error) throw error;
      } catch (error) {
        console.log(error);
        throw error;
    }
}

  async function goToCreateMessages(username) {
    try { 
          const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("username", username);
          if (profileError) throw profileError;
          // let listExists = checkMessagesList(user.id);
          const { data: {user}, error: userError } = await supabase.auth.getUser();
          console.log('UserID from findUsersModal', user?.id)
          console.log('ProfileData UserID from findUsersModal', profileData[0].id)

          if (await checkMessagesList(profileData[0].id) === false) {
            // Creating a new message list for the recipient because they haven't made one yet.
            console.log('Creating a new message list for the recipient because they haven\'t made one yet.');
            await createMessageList(profileData[0].id, user.id);
          } else if (await checkMessagesList(profileData[0].id) === true) {
            // Adding the user to the recipient's message list
            console.log('Adding the user to the recipient\'s message list');
            await addMessageList(profileData[0].id, user.id);
          }

          if (await checkMessagesList(user.id) === false) {
              // Creating a new message list for the user because they haven't made one yet.
              console.log('Creating a new message list for the user because they haven\'t made one yet.');
              await createMessageList(user.id, profileData[0].id);
          } else if (await checkMessagesList(user.id) === true) {
            // Adding the recipient to the user's message list
            console.log('Adding the recipient to the user\'s message list');
            await addMessageList(user.id, profileData[0].id);
          }
          console.log('Username', username);
          router.push(`/messages/u/${username}`);
          router.refresh();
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
                        className="size-10 rounded-full flex-shrink-0"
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
