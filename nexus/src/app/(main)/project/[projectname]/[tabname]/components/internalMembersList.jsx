"use client";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { BiChevronDown } from "react-icons/bi";
import { motion } from "framer-motion";
import styles from "@/app/ui/styles.module.css";
import { getMemberRoles } from "@/utils/processes/projectFunctions";

export default function MembersList({ isExpandable = true, showTitle = true, hideTabs = true, hideWrapper }) {
    const supabase = createClient();
    let pathname = usePathname();
    let projectName = pathname.split("/")[2];
    const [usernameAvatarUrl, setUsernameAvatarUrl] = useState([]);
    // Tabs State
    const tabs = ["Members", "Pins", "Files", "Links"];
    const [selected, setSelected] = useState(tabs[0]);

    const fetchAvatarUrls = async (list_members) => {
        const urls = [];
        for (const userID of list_members) {
            try {
                const { data, error } = await supabase.from("profiles").select("avatar_url").eq("id", userID).single();
                if (error) throw error;
                if (data?.avatar_url) {
                    urls.push(data.avatar_url);
                }
            } catch (error) {
                console.error(error);
            }
        }
        return urls;
    };

    const pairUsernamesWithAvatars = (usernames, avatars, occupations, roles) => {
        const pairedData = usernames.map((username, index) => ({
            username,
            avatarUrl: avatars[index] || null,
            occupation: occupations[index] || null,
            role: roles[index] || null,
        }));
        setUsernameAvatarUrl(pairedData);
    };

    const getMembers = async () => {
        try {
            const { data: project, error } = await supabase.from("projects").select("list_members").eq("name", projectName).single();
            if (error) {
                console.error(error);
                throw error;
            }
            let avatarUrls = await fetchAvatarUrls(project.list_members);

            const roles = [];
            const fetchUsernames = async (list_members) => {
                const usernames = [];

                for (const userID of list_members) {
                    const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", userID).single();
                    if (profileError) throw profileError;
                    if (profileData?.username) {
                        roles.push(await getMemberRoles(projectName, userID));
                        usernames.push(profileData.username);
                    }
                }
                return usernames;
            };
            const usernames = await fetchUsernames(project.list_members);

            // console.log("Roles:", roles);

            const fetchOccupations = async (list_members) => {
                const occupation = [];
                for (const userID of list_members) {
                    const { data: profileData, error: profileError } = await supabase.from("profiles").select("aboutme").eq("id", userID).single();
                    if (profileError) throw profileError;

                    if (profileData?.aboutme) {
                        occupation.push(profileData.aboutme?.title);
                        // console.log("User occupations", profileData.aboutme?.title);
                    }
                }
                // console.log("Final Occupations Array", occupation);
                return occupation;
            };
            const occupation = await fetchOccupations(project.list_members);
            pairUsernamesWithAvatars(usernames, avatarUrls, occupation, roles);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        getMembers();
    }, [projectName]);

    const [isExpanded, setIsExpanded] = useState(true);

    return (
        <aside
            style={!hideWrapper ? { height: "calc(100vh - 70px)" } : {}}
            className={
                !hideWrapper
                    ? `sticky top-0 z-0 ml-auto overflow-x-hidden overflow-y-scroll border-l border-l-blackLight bg-black py-5 text-white ${styles.scroll}`
                    : ""
            }
        >
            {!hideTabs && (
                <div className="mb-5 ml-5 mr-3 flex w-max items-center gap-2 rounded-full bg-blackLight">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setSelected(tab)}
                            className={`${selected === tab ? "text-white" : "text-white/75"} relative rounded-full px-4 py-2 text-sm transition-colors`}
                        >
                            <span className="relative z-10">{tab}</span>
                            {selected === tab && (
                                <motion.span
                                    layoutId="pill-tab"
                                    transition={{ type: "spring", duration: 0.5 }}
                                    className="absolute inset-0 z-0 rounded-full bg-primary"
                                ></motion.span>
                            )}
                        </button>
                    ))}
                </div>
            )}

            {showTitle && (
                <h1 className="ml-5 mr-3 flex items-center gap-2 text-xl font-bold">
                    Active Members
                    {isExpandable && (
                        <BiChevronDown
                            onClick={() => setIsExpanded((prev) => !prev)}
                            className={`cursor-pointer text-2xl duration-200 ${isExpanded ? "" : "rotate-180"}`}
                        />
                    )}
                </h1>
            )}

            <div
                className={`flex w-full flex-col overflow-hidden duration-200 ${!isExpanded ? "h-0 opacity-0" : `${showTitle ? "mt-5" : ""} h-max opacity-100`}`}
            >
                {usernameAvatarUrl.map(({ username, avatarUrl, occupation }, index) => (
                    <Link href={`/profile/${username}`} key={index} className="flex items-center space-x-3 py-2 pl-5 pr-3 hover:bg-blackLight">
                        {avatarUrl && (
                            <Image
                                width={`40`}
                                height={`40`}
                                className="size-10 rounded-full"
                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`}
                                alt={username + "prf"}
                            />
                        )}
                        <h1 className="text-base font-semibold">
                            {username} {index === 0 && "- Owner"}
                            <br />
                            <span className="text-sm font-normal text-white/75">{occupation}</span>
                        </h1>
                    </Link>
                ))}
            </div>
        </aside>
    );
}
