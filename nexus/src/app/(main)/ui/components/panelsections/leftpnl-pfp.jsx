"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { IoEllipsisHorizontal } from "react-icons/io5";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/store/zustand/user";
import { useGithub } from "@/lib/store/zustand/github";

export default function LeftPnlPFP({ username, avatar_urll, fullName }) {
  const supabase = createClient();
  const router = useRouter();
  // const [isAdmin, setIsAdmin] = useState(false);
  const { user } = useUser();
  const { clearGithub } = useGithub();

  // useEffect(() => {
  //   const checkAdminStatus = async () => {
  //     try {
  //       const response = await fetch("/api/admin/validate");
  //       const data = await response.json();
  //       setIsAdmin(data.isAdmin);
  //     } catch (error) {
  //       console.error("Error checking admin status:", error);
  //       setIsAdmin(false);
  //     }
  //   };

  //   checkAdminStatus();
  // }, []);

  const logout = async () => {
    const { data, error } = await supabase.auth.signOut();
    clearGithub();
    if (error) console.error("Error logging out:", error);
    window.location.href = "/login";
  };

  const [expanded, setExpanded] = useState(false);

  const expandedNav = (
    <div className="leftPanelProfile fixed bottom-0 left-[5.3rem] z-[800] flex w-64 flex-col border-y border-r border-blackLight bg-black text-white">
      <button className="absolute right-0 top-0 p-3" onClick={() => setExpanded(false)}>
        <svg width="12" height="12" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L17 17M1 17L17 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="flex flex-col items-center gap-2 border-b border-blackLight p-5">
        <Image
          className="size-20 rounded-full"
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_urll}`}
          alt="profile picture"
          width={80}
          height={80}
        />
        <p className="text-lg font-bold">{fullName}</p>
        <button
          onClick={() => router.push("/profile/edit")}
          className="mx-8 flex w-full justify-center gap-2 rounded-full border border-white/50 px-4 py-2 text-sm font-bold hover:bg-white hover:text-black"
        >
          Edit Your Profile
        </button>
        {/* {isAdmin && (
          <button
            onClick={() => router.push("/admin")}
            className="mx-8 flex w-full justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold hover:bg-primary/80"
          >
            Admin Controls
          </button>
        )} */}
      </div>
      <div className="flex flex-col gap-1.5 p-5 font-bold">
        <div className="flex cursor-pointer items-center rounded-xl px-4 py-2 text-sm duration-300 hover:bg-blackLight">
          <svg width="23" height="22" viewBox="0 0 23 22" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-2">
            <path
              d="M21.6135 13.6396C20.6762 13.9132 19.6817 14.0603 18.6516 14.0603C13.0232 14.0603 8.46043 9.66818 8.46043 4.25018C8.46043 3.25896 8.61314 2.30208 8.89716 1.40015C4.71332 2.62153 1.66797 6.36319 1.66797 10.7895C1.66797 16.2075 6.2307 20.5997 11.8591 20.5997C16.4578 20.5997 20.3451 17.6676 21.6135 13.6396Z"
              stroke="#fff"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          Dark Mode
          <button
            className="ml-auto flex h-4 w-8 items-center rounded-xl bg-white outline outline-2 outline-white"
            onClick={() => {
              document.querySelector("html").classList.toggle("light");
            }}
          >
            <div className="h-4 w-4 rounded-full bg-black"></div>
          </button>
        </div>
        <a href={`/profile/${username}`} className="flex rounded-xl px-4 py-2 text-sm duration-300 hover:bg-blackLight">
          <svg width="23" height="22" viewBox="0 0 23 22" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-2">
            <path
              d="M1.66797 19.5123C1.66797 15.7368 4.94475 12.6761 11.6408 12.6761C18.3368 12.6761 21.6136 15.7368 21.6136 19.5123C21.6136 20.113 21.1583 20.5999 20.5968 20.5999H2.6848C2.12322 20.5999 1.66797 20.113 1.66797 19.5123Z"
              stroke="#fff"
              strokeWidth="2"
            />
            <path
              d="M15.3806 4.9999C15.3806 6.98813 13.7062 8.5999 11.6408 8.5999C9.57534 8.5999 7.90098 6.98813 7.90098 4.9999C7.90098 3.01168 9.57534 1.3999 11.6408 1.3999C13.7062 1.3999 15.3806 3.01168 15.3806 4.9999Z"
              stroke="#fff"
              strokeWidth="2"
            />
          </svg>
          My Profile
        </a>
        <a href="/accounts/settings" className="flex rounded-xl px-4 py-2 text-left text-sm duration-300 hover:bg-blackLight">
          <svg width="23" height="22" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-2">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12.3824 2.31627C11.9383 0.561243 9.34373 0.561243 8.89962 2.31627C8.83331 2.57999 8.70326 2.82492 8.52004 3.03112C8.33683 3.23732 8.10562 3.39897 7.84525 3.50291C7.58487 3.60684 7.30268 3.65014 7.02164 3.62927C6.74059 3.60839 6.46864 3.52394 6.22791 3.38279C4.62442 2.44227 2.78952 4.20855 3.76657 5.75207C4.39769 6.74884 3.83787 8.04936 2.65979 8.32499C0.835409 8.75137 0.835409 11.25 2.65979 11.6753C2.93383 11.7392 3.18832 11.8645 3.40253 12.041C3.61674 12.2175 3.78462 12.4402 3.89249 12.691C4.00037 12.9418 4.04519 13.2135 4.02331 13.4841C4.00143 13.7547 3.91346 14.0165 3.76657 14.2482C2.78952 15.7917 4.62442 17.558 6.22791 16.6175C6.4686 16.4761 6.74057 16.3914 7.02169 16.3704C7.30281 16.3493 7.58512 16.3924 7.84564 16.4963C8.10615 16.6001 8.33751 16.7617 8.52087 16.9679C8.70422 17.1741 8.8344 17.4191 8.90079 17.6829C9.34373 19.439 11.9395 19.439 12.3813 17.6829C12.4479 17.4192 12.5782 17.1744 12.7616 16.9684C12.945 16.7623 13.1763 16.6008 13.4367 16.497C13.6972 16.3932 13.9794 16.35 14.2604 16.3709C14.5414 16.3919 14.8134 16.4764 15.0541 16.6175C16.6576 17.558 18.4925 15.7917 17.5155 14.2482C17.3688 14.0165 17.2811 13.7547 17.2593 13.4842C17.2376 13.2136 17.2825 12.942 17.3903 12.6913C17.4981 12.4406 17.6659 12.2179 17.88 12.0414C18.094 11.8648 18.3484 11.7394 18.6222 11.6753C20.4466 11.2489 20.4466 8.75025 18.6222 8.32499C18.3482 8.26108 18.0937 8.13578 17.8795 7.95928C17.6653 7.78278 17.4974 7.56007 17.3895 7.3093C17.2817 7.05853 17.2369 6.78677 17.2587 6.51617C17.2806 6.24556 17.3686 5.98376 17.5155 5.75207C18.4925 4.20855 16.6576 2.44227 15.0541 3.38279C14.8134 3.52418 14.5415 3.60886 14.2603 3.62992C13.9792 3.65098 13.6969 3.60784 13.4364 3.504C13.1759 3.40016 12.9445 3.23856 12.7612 3.03236C12.5778 2.82616 12.4476 2.58119 12.3813 2.3174L12.3824 2.31627Z"
              stroke="#fff"
              strokeWidth="2"
            />
            <path
              d="M12.7187 10C12.7187 11.1046 11.7885 12 10.641 12C9.49355 12 8.56335 11.1046 8.56335 10C8.56335 8.89543 9.49355 8 10.641 8C11.7885 8 12.7187 8.89543 12.7187 10Z"
              stroke="#fff"
              strokeWidth="2"
            />
          </svg>
          Settings
        </a>

        <button className="flex rounded-xl px-4 py-2 text-left text-sm text-danger duration-300 hover:bg-blackLight" onClick={logout}>
          <svg width="23" height="22" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-2 stroke-danger">
            <path
              d="M13.3909 5.8001V3.7001C13.3909 3.14314 13.1591 2.609 12.7465 2.21517C12.334 1.82135 11.7744 1.6001 11.191 1.6001H3.49139C2.90794 1.6001 2.34839 1.82135 1.93584 2.21517C1.52328 2.609 1.2915 3.14314 1.2915 3.7001V16.3001C1.2915 16.8571 1.52328 17.3912 1.93584 17.785C2.34839 18.1788 2.90794 18.4001 3.49139 18.4001H11.191C11.7744 18.4001 12.334 18.1788 12.7465 17.785C13.1591 17.3912 13.3909 16.8571 13.3909 16.3001V14.2001M6.79122 10.0001H19.9905M19.9905 10.0001L16.6907 6.8501M19.9905 10.0001L16.6907 13.1501"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Log Out
        </button>
      </div>
    </div>
  );

  useEffect(() => {
    const closeNav = (e) => {
      if (expanded && !e.target.closest(".leftPanelProfile")) {
        setExpanded(false);
      }
    };
    document.addEventListener("click", closeNav);
    return () => document.removeEventListener("click", closeNav);
  }, [expanded]);

  return (
    <>
      {expanded && expandedNav}
      <div
        className="leftPanelProfile hover: flex cursor-pointer items-center justify-center gap-3 border-t border-t-blackLighter p-2.5 hover:bg-[#333333]"
        onClick={() => setExpanded(!expanded)}
      >
        <Image
          className="size-[45px] rounded-full"
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_urll}`}
          alt="profile picture"
          width={45}
          height={45}
        />
      </div>
    </>
  );
}
