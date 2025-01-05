"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FaArrowLeft } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { BiChevronDown } from "react-icons/bi";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem, Skeleton } from "@nextui-org/react";
import CreateChannelModal from "./functions/createChannel";

export default function ProjectLeftPanelClient({ projectInfo, channelsInfo, staticLinks, icons, discussionsInfo, loaded = false }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [categoryChosen, setCategoryChosen] = useState("");
    const [isLoaded, setIsLoaded] = useState(loaded);
    // console.log("ProjectLeftPanelClient called. Pathname:", pathname);

    let segments = pathname.split("/") || [];
    let currentTabRoute = segments[segments.length - 1].replace(/%20/g, " ");

    function openCreateChannelModal({ chosenCategory }) {
        setCategoryChosen(chosenCategory);
        onOpen();
    }

    function updateLastPressed() {
        const projectStorage = JSON.parse(localStorage.getItem("projectStorage")) || {};
        // console.log("LocalStorage:", projectStorage);
        if (!projectStorage[projectInfo?.name]) {
            projectStorage[projectInfo?.name] = { currentRoute: pathname };
        } else {
            // projectStorage[projectInfo?.name].lastPressed[category] = currentTabRoute;
            projectStorage[projectInfo?.name].currentRoute = pathname;
        }
        localStorage.setItem("projectStorage", JSON.stringify(projectStorage));
    }

    useEffect(() => {
        updateLastPressed();
    }, []);

    return (
        <>
            <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r border-r-blackLight bg-black text-white">
                <div>
                    <div className="flex items-center justify-between border-b border-blackLight px-5 py-3 text-xl font-bold">
                        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `animate-pulse`} rounded-full bg-blackLight`}>
                            {/* <div className="flex w-full items-center space-x-4"> */}
                            {/* <button onClick={() => router.push(`/project/${projectInfo?.name}`)}>
                                    <FaArrowLeft className="text-xl" />
                                </button> */}
                            <h2>{projectInfo?.name}</h2>
                            {/* </div> */}
                        </Skeleton>

                        <Dropdown
                            placement="bottom-end"
                            shouldBlockScroll={false}
                            classNames={{
                                content: "p-0",
                            }}
                            offset={0}
                        >
                            <DropdownTrigger>
                                <button className="flex translate-x-2 items-center justify-center rounded-full p-2.5 text-2xl font-semibold text-white hover:bg-blackLight">
                                    <HiDotsHorizontal />
                                </button>
                            </DropdownTrigger>
                            <DropdownMenu
                                itemClasses={{
                                    base: "rounded-lg hover:bg-blackLight text-white",
                                    title: "text-sm font-semibold flex gap-1.5 items-center",
                                }}
                                classNames={{
                                    base: "p-0",
                                    list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
                                }}
                            >
                                <DropdownItem className="text-white" textValue="Contact Owner">
                                    <Link href={``} className="flex w-full items-center space-x-2">
                                        <p className="mr-4">Contact Owner</p>
                                    </Link>
                                </DropdownItem>

                                <DropdownItem className="text-white" textValue="Settings">
                                    <Link href={``} className="flex w-full items-center space-x-2">
                                        <p className="mr-4">Settings</p>
                                    </Link>
                                </DropdownItem>

                                <DropdownItem className="text-danger" textValue="Report">
                                    Report Project
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>

                    <div className="flex flex-col gap-1 border-b border-blackLight py-2.5">
                        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `visible animate-pulse`} hidden rounded-lg bg-blackLight`}>
                            <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
                            <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
                            <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
                        </Skeleton>
                        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `animate-pulse`} rounded-lg bg-blackLight`}>
                            {staticLinks.map(({ name, url, icon }) => (
                                <Link
                                    key={name}
                                    // onClick={() => updateLastPressed(name)}
                                    href={`/project/${projectInfo?.name}/${url}`}
                                    className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium hover:bg-blackLight ${currentTabRoute === name ? "bg-blackLighter hover:bg-blackLighter" : "text-white/75"}`}
                                >
                                    {icon && <Image alt={name} src={icon} className={`size-6 ${currentTabRoute === name ? "" : "opacity-75"}`} />}
                                    {name}
                                </Link>
                            ))}
                        </Skeleton>
                    </div>

                    <div className="py-2.5">
                        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `visible animate-pulse`} hidden rounded-lg bg-blackLight`}>
                            <Skeleton
                                className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5 text-base font-medium`}
                            />
                            <Skeleton
                                className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5 text-base font-medium`}
                            />
                            <Skeleton
                                className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5 text-base font-medium`}
                            />
                        </Skeleton>
                        {channelsInfo.map((info) => (
                            <div key={info.created_at}>
                                <nav className="mx-5 mb-2.5 flex items-center justify-between text-white/50">
                                    <h3 className="font-medium">{info.categoryTitle}</h3>

                                    <div className="flex items-center gap-1">
                                        <button onClick={() => openCreateChannelModal({ chosenCategory: info.categoryTitle })}>
                                            {/* Plus to open the createChannel modal */}
                                            <svg
                                                className="stroke-white/50"
                                                width="20"
                                                height="20"
                                                viewBox="0 0 35 35"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                                            </svg>
                                        </button>
                                        <BiChevronDown className="text-2xl" />
                                    </div>
                                </nav>

                                {info.channels &&
                                    info.channels.map(({ name, type }) => (
                                        <div key={name}>
                                            <Link
                                                // onclick={() => updateLastPressed(info.categoryTitle)}
                                                href={`/project/${projectInfo?.name}/${info.categoryTitle}/${name}?type=${type}`}
                                                className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 text-base font-medium hover:bg-[#222] ${currentTabRoute === name ? "bg-blackLighter text-white hover:bg-blackLighter" : "text-white/75"}`}
                                            >
                                                <div className={`${currentTabRoute === name ? "opacity-100" : "opacity-75"}`}>
                                                    {type === "Chat" ? <Image alt="Chat Icon" className="size-6" src={icons.chat} /> : ""}
                                                    {type === "Kanban Board" ? <Image alt="Kanban Icon" className="size-6" src={icons.kanban} /> : ""}
                                                    {type === "Discussion" ? (
                                                        <Image alt="Discussion Icon" className="size-6" src={icons.discussion} />
                                                    ) : (
                                                        ""
                                                    )}
                                                    {type === "Voice Chat" ? <Image alt="Voice Icon" className="size-6" src={icons.speaker} /> : ""}
                                                </div>
                                                {name}
                                            </Link>
                                            {type === "Discussion" &&
                                                discussionsInfo
                                                    .filter((disc) => disc.identifier === `${projectInfo?.name}_${info.categoryTitle}_${name}`)
                                                    .map((disc) => (
                                                        <div className="ml-8 flex flex-col border-l-[3px] border-blackLighter">
                                                            {discussionsInfo
                                                                .filter(
                                                                    (disc) =>
                                                                        disc.identifier === `${projectInfo?.name}_${info.categoryTitle}_${name}`,
                                                                )
                                                                .map((disc) => (
                                                                    <Link
                                                                        // onclick={() => updateLastPressed(info.categoryTitle)}
                                                                        key={disc.id}
                                                                        href={`/project/${projectInfo?.name}/${info.categoryTitle}/${name}/${disc.discussionName}`}
                                                                        className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 text-sm font-medium text-white hover:bg-[#222] ${currentTabRoute === disc.discussionName ? "bg-blackLighter text-white hover:bg-blackLighter" : "text-white/75"}`}
                                                                    >
                                                                        {disc.discussionName}
                                                                    </Link>
                                                                ))}
                                                        </div>
                                                    ))}
                                        </div>
                                    ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="border-t border-blackLight">
                    <button
                        onClick={() => router.push(`/project/${projectInfo?.name}`)}
                        className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-[#222]/40"
                    >
                        <FaArrowLeft className="text-xl" />
                        <h1 className="text-sm font-bold">Back to Project Home</h1>
                    </button>
                </div>
            </aside>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                <ModalContent>
                    {(onClose) => <CreateChannelModal prjName={projectInfo?.name} category={categoryChosen} onClose={onClose} />}
                </ModalContent>
            </Modal>
        </>
    );
}
