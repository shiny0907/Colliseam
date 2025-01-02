"use client";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import TimeAgo from "react-timeago";
import Image from "next/image";
import Link from "next/link";

export default function NotificationProjectRequest({ id, name, image, link, creator_id, time, read, status }) {
    const router = useRouter();
    const supabase = createClient();
    let formatName = name.split(" ");
    let username = formatName[0];
    let projectName = formatName[formatName.length - 1];

    const [hide, setHide] = useState(false);
    const [markRead, setMarkRead] = useState(read);
    const [updateStatus, setUpdateStatus] = useState(status);

    const markReadNotification = async () => {
        try {
            if (markRead === true) {
                console.log("Notification already read");
                return;
            }
            const { error } = await supabase
                .from("notifications")
                .update({
                    read: true,
                })
                .eq("id", id);
            console.log("Notification read");

            if (error) {
                console.log("Error updating notification:", error);
                throw error;
            }
            setMarkRead(true);
        } catch (error) {
            console.log("Error marking notification as read:", error);
        }
    };

    const declineRequest = async () => {
        try {
            if (updateStatus === "declined") {
                console.log("Request already declined");
                return;
            }
            // Decline request table
            const { error: questionaireError } = await supabase
                .from("project_questionaire")
                .update({
                    status: "declined",
                })
                .eq("requestor_id", creator_id);
            console.log("Request declined");

            if (questionaireError) {
                console.log("Error updating questionaire:", questionaireError);
                throw questionaireError;
            }

            // Update notification
            const { error: notificationError } = await supabase
                .from("notifications")
                .update({
                    read: true,
                    status: "declined",
                })
                .eq("id", id);
            console.log("Notification updated");

            if (notificationError) {
                console.log("Error updating notification:", notificationError);
                throw notificationError;
            }

            setHide(true);
        } catch (error) {
            console.log("Error declining request:", error);
        }
        router.refresh();
    };

    return (
        // <button onClick={markReadNotification}>
        <div
            onClick={markReadNotification}
            className={`${hide && `hidden`} ${markRead === false ? `bg-white/10` : `bg-transparent`} flex flex-col rounded-3xl p-3 hover:bg-white/20`}
        >
            <div className="grid grid-cols-5 gap-x-1 gap-y-2 p-3">
                <div className="col-span-1 h-max w-max">
                    <Image width={45} height={45} src={image} alt="avatar" className="rounded-full" />
                </div>
                <div className="col-span-4 flex flex-col space-y-2">
                    <div className="flex w-full flex-col">
                        <p className="text-base font-medium">
                            <Link href={`/profile/${username}`} className="font-bold">
                                {username}
                            </Link>{" "}
                            requested to join
                            <Link href={link} className="font-bold">
                                {projectName}
                            </Link>
                        </p>
                        <p className="text-sm">
                            <time className="pointer-events-none text-xs font-medium opacity-75">
                                <TimeAgo date={time} />
                            </time>
                        </p>
                    </div>
                    <div className="flex space-x-2">
                        {updateStatus === "declined" ? (
                            <button className="rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold">Request Declined</button>
                        ) : (
                            <>
                                <button onClick={declineRequest} className="rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold">
                                    Decline
                                </button>
                                <button
                                    onClick={() => router.push(`/project/${projectName}/requests`)}
                                    className="rounded-full bg-primary px-4 py-2 text-sm font-semibold"
                                >
                                    View
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
        // </button>
    );
}
