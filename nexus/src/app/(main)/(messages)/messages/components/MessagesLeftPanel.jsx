"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Search from "@/app/(main)/home/components/search";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import FindUsersModal from "./findUsersModal";
import MessagesLeftPanelSkeleton from "./MessagesLeftPanelSkeleton";

// Icons
import MessagePlus from "../../../../../../public/icons/messages-square_plus.svg";

export default function MessagesLeftPanel() {
    const supabase = createClient();
    let pathname = usePathname();

    const [selectedFilter, setSelectedFilter] = useState(0);

    const [usersData, setUsersData] = useState([]);
    const [loading, setLoading] = useState(true);

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    // get the users you have sent messages to
    const getDMs1 = async () => {
        let user_ids = [];
        let users = [];

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();
        if (userError) {
            console.error(userError);
            return;
        }

        const { data, error } = await supabase.from("messages_list").select("*").eq("id", user.id).single();
        console.log(data);
        if (error) {
            console.error(error);
            return;
        }

        if (data !== null) {
            function getIDS(data) {
                let ids = [];
                // Check if msg_list exists and is an object
                if (data.msg_list && typeof data.msg_list === "object" && !Array.isArray(data.msg_list)) {
                    // Extract the keys from the object
                    const userIds = Object.keys(data.msg_list);
                    userIds.forEach((userId) => {
                        ids.push(userId);
                    });
                } else {
                    console.error("msg_list is not an object or is undefined:", data.msg_list);
                }
                return ids; // Ensure IDs are returned
            }
            user_ids = getIDS(data); // Call the function to get IDs
        }

        for (const memb of user_ids) {
            try {
                const { data: userData, error: userError } = await supabase.from("profiles").select("*").eq("id", memb).single();
                if (userError) throw userError;

                if (userData) {
                    users.push(userData);
                }
            } catch (error) {
                console.error(error);
            }
        }
        setUsersData(users);
        setLoading(false);
    };

    useEffect(() => {
        getDMs1(); // if you are the sender
    }, []);

    if (loading) return <MessagesLeftPanelSkeleton />;

    return (
        <>
            <nav className="sticky top-0 z-0 flex h-screen w-96 flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
                <div className="flex w-full flex-col text-white">
                    <div className="w-full border-b border-white/10 p-5 pr-5">
                        <Search />
                    </div>
                    <div className="border-b border-white/10 p-5">
                        <h1 className="px-3 text-xl font-bold">Friends</h1>
                    </div>

                    <div className="flex w-full p-5 px-8">
                        <h1 className="text-xl font-bold">Messages</h1>
                        <button className="ml-auto" onClick={onOpen}>
                            <Image src={MessagePlus} width={23} height={23} alt="messageIcon" className="ml-auto" />
                        </button>
                    </div>

                    <div className="flex flex-col px-5">
                        {/* Filter Messages */}
                        <div className="flex gap-2 px-3 pb-5">
                            {["All", "Unread", "Groups", "Users"].map((item, i) => (
                                <button
                                    key={item}
                                    onClick={() => setSelectedFilter(i)}
                                    className={`rounded-full px-4 py-2 text-sm font-bold ${i === selectedFilter ? "bg-primary" : "bg-blackLight hover:bg-white hover:text-black"}`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                        <div style={{ height: "calc(100vh - 280px)" }} className="flex flex-col space-y-2 overflow-y-auto">
                            {usersData.map(
                                (
                                    user,
                                    index, // if you are the sender
                                ) => (
                                    <Link key={index} href={`/messages/u/${user.username}`}>
                                        <div
                                            className={`flex items-center space-x-3 rounded-xl p-3 text-white duration-200 hover:bg-blackLight ${
                                                pathname.split("/")[3] === user.username ? "bg-[#2B2B2B] hover:!bg-[#2B2B2B]" : ""
                                            }`}
                                        >
                                            <Image
                                                width={40}
                                                height={40}
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
                                                alt={user.username + "pfp"}
                                                className="size-10 rounded-full"
                                            />
                                            <div className="grid grid-cols-3">
                                                <div className="col-span-2 flex flex-col">
                                                    <h1 className="text-base font-bold">{user.username}</h1>
                                                    <p>{/*Last message sent*/}</p>
                                                </div>
                                                <div className="col-span-1">{/* Messages unread */}</div>
                                            </div>
                                        </div>
                                    </Link>
                                ),
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
                <ModalContent>{(onClose) => <FindUsersModal onClose={onClose} />}</ModalContent>
            </Modal>
        </>
    );
}
