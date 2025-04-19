"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Autocomplete, AutocompleteItem, Avatar, Button } from "@heroui/react";
import { useInfiniteScroll } from "@heroui/use-infinite-scroll";
import { useProfilesList } from "./useProfilesList";
import { useUser } from "@/lib/store/zustand/user";
import { handleMessageRequestNotification, createChat } from "@/lib/api/messages";
import { toast } from "sonner";

export default function FindUsersModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { items, hasMore, isLoading, onLoadMore } = useProfilesList({ fetchDelay: 1500 });

  const user = useUser((state) => state.user);

  async function goToCreateMessages(user_id: string, username: string) {
    // console.log("clicked");
    try {
      let participants = [user?.id, user_id];
      let messageUser = await createChat(participants, "direct_message");
      // console.log("Message user result:", messageUser);

      // console.log("Username", username);
      // console.log("Chat id:", messageUser?.chat?.id);

      // Only navigate if we have a valid chat ID
      if (messageUser?.chat?.id) {
        const encodedChatId = btoa(messageUser.chat.id.toString());
        router.push(`/messages/u/${username}?type=direct_message&id=${encodedChatId}`);
        await handleMessageRequestNotification(user?.id!, user_id);
        onClose(); // Close the modal after successful navigation
        router.refresh();
      } else {
        // console.error("Error: No chat ID returned from createChat");
        // You could show an error message to the user here
        toast.error("Failed to create chat. Please try again.");
      }
    } catch (error) {
      // console.error("Error in goToCreateMessages:", error);
      // You could show an error message to the user here
      toast.error("An error occurred while creating the chat. Please try again.");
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
      <div className={`no-scrollbar top-0 flex h-full min-w-[400px] items-center justify-center overflow-hidden`}>
        <div className="h-[23.5rem] w-full overflow-hidden rounded-2xl border border-blackLighter bg-black p-5">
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
              // @ts-expect-error
              color="white"
              defaultItems={items}
              inputProps={{
                // @ts-expect-error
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
                // @ts-expect-error
                <AutocompleteItem key={item.id} textValue={item.username}>
                  <div className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-2">
                      <Avatar
                        // @ts-expect-error
                        alt={item.username}
                        className="size-10 flex-shrink-0 rounded-full" // @ts-expect-error
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${item.avatar_url}`}
                      />
                      <div className="flex flex-col">
                        {/* @ts-expect-error */}
                        <span className="text-base font-bold">{item.username}</span> {/* @ts-expect-error */}
                        <span className="text-sm font-semibold opacity-75">{item.aboutme.title}</span>
                      </div>
                    </div>
                    <Button
                      // @ts-expect-error
                      onPress={() => goToCreateMessages(item.id, item.username)}
                      className="mr-0.5 rounded-full border-2 border-blackLighter text-sm font-medium text-white hover:bg-blackLight"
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
