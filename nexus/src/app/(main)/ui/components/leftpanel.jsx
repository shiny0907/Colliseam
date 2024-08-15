"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import Notifications from "@/app/(main)/ui/components/Notifications/Notifications"
import styles from "@/app/ui/styles.module.css";

import NexusIcon from "../../../../../public/nexusbrand/iconTransparentbg.svg";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useContext } from "react";

import { GlobalStateContext } from "@/app/(main)/ui/statemanagement/GlobalContext";
// import component 👇
import Drawer from 'react-modern-drawer'

//import styles 👇
import 'react-modern-drawer/dist/index.css'

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  useEffect(() => {
    document.body.classList.remove("no-scrollbar");
  }, []);

  const { isToggled, toggleState } = useContext(GlobalStateContext);


  return (
    <>
      {/* <div className=""> */}
        <div className="z-[60]  sticky top-0 flex h-screen flex-shrink-0 flex-col items-center  border-r border-r-blackLight bg-black text-white">
          <div className={`flex flex-grow flex-col items-center overflow-y-scroll pb-8 pl-1.5 bg-black ${styles.scroll}`}>
            <Link href="/home" className="my-5 px-2.5">
              <Image className="size-12" src={NexusIcon} alt="Nexus Logo" />
            </Link>
            <LeftPnlSect1 />
            <LeftPnlProjects uid={uuid} />
          </div>

          <div className="sticky bottom-0 w-full z-[800]">
            <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
          </div>
        </div>
      {/* </div> */}
      <Drawer
          open={isToggled}
          onClose={toggleState}
          direction='left'
          className='ml-[5.3rem] bg-black'
          zIndex={0}
          size={300}
      >
          {/* <div className="bg-black text-white h-full">
            Hello World
          </div> */}
          <Notifications />
      </Drawer>
    </>
  );
}
