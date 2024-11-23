"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

import { usePathname } from "next/navigation";

// channel type components
import Kanban from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Kanban'
import Chat from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Chat'
import Voice from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Voicechat'
import Discussion from '@/app//(main)/project/[projectname]/[tabname]/channelTypes/Discussion'


export default function InternalPage({ params }) {

    const [channelType, setChannelType] = useState(null);
    const [channelName, setChannelName] = useState(null);

    let channelTypes = [
        "Kanban Board",
        "Chat",
        "Discussion",
        "Voice Chat"
    ]

  let pathname = usePathname();

  const [loading, setLoading] = useState(true);
  let projectName = pathname.split("/")[2];
  
  let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

  // Extract the 'type' parameter from the URL
  useEffect(() => {
    console.log('Channel name',params.channelname);
    let url = params.channelname
    let urlStructured = url.split('%20').join(' ');
    console.log('URL Structured',urlStructured);
    setChannelName(urlStructured);
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type');
    console.log('Channel Type',type);
    setChannelType(type);
  }, []);
  
//   const specialTabs = ["Dashboard", "Announcement", "Feed", "Calendar", "Chat"];

  return (
    <>
        {channelType === "Kanban Board" && <Kanban prjName={projectName} chName={channelName}  />}
    </>
  );
}
