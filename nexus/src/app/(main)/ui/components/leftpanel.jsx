"use client";

import { useState, useEffect, useContext } from "react";
import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import Notifications from "@/app/(main)/ui/components/Notifications/Notifications";
import styles from "@/app/ui/styles.module.css";

import { NexusIcon } from "./panelsections/icons";
import Link from "next/link";

import { GlobalStateContext } from "@/app/(main)/ui/statemanagement/GlobalContext";
import Drawer from "react-modern-drawer";

import "react-modern-drawer/dist/index.css";

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        document.body.classList.remove("no-scrollbar");
        // Refresh LeftPnlProjects once on page load
        setRefreshKey((prevKey) => prevKey + 1);
    }, []);

    const { isToggled, toggleState } = useContext(GlobalStateContext);

    return (
        <>
            <div className="sticky top-0 z-[60] flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
                <div className={`flex flex-grow flex-col items-center overflow-y-scroll bg-black pb-8 pl-1.5 ${styles.scroll}`}>
                    <Link href="/home" className="my-5 px-2.5">
                        <div className="flex size-12 items-center justify-center">
                            <NexusIcon />
                        </div>
                    </Link>
                    <LeftPnlSect1 />
                    <LeftPnlProjects key={refreshKey} uuid={uuid} />
                </div>

                <div className="sticky bottom-0 z-[800] w-full">
                    <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
                </div>
            </div>

            <Drawer
                open={isToggled}
                onClose={toggleState}
                direction="left"
                className="ml-[5.3rem] bg-black"
                size={350}
                zIndex={30}
                customIdSuffix="drawer"
            >
                <Notifications />
            </Drawer>
        </>
    );
}
