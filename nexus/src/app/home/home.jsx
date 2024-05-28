"use client";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Feed from "./functionality/feed";
import CreatePost from "./functionality/createpost";
import Trending from "./components/trending";
import Jobs from "./components/jobs";
import Search from "./components/search";

import Link from "next/link";
import { useVisibility } from "@/app/home/statemanagement/VisibilityContext";

export default function Home() {
  const { isVisible, toggleVisibility } = useVisibility();

  return (
    <>
      {/* Insert a feed component */}
      {isVisible ? (
        <CreatePost />
      ) : (
        <>
          <Feed />
          <Feed /> {/* Duplicate for testing */}
        </>
      )}
      {/* <div className="flex flex-col w-full">
                            Crazy
                        </div> */}
    </>
  );
}
