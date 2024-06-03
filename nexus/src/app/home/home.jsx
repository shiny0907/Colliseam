"use client";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Feed from "./functionality/feed";
import CreatePost from "@/app/ui/functionality/createpost";
import Trending from "./components/trending";
import Jobs from "./components/jobs";
import Search from "./components/search";
import Link from "next/link";
import { useVisibility } from "../ui/statemanagement/VisibilityContext";

export default function Home() {
  const { isVisible, toggleVisibility } = useVisibility();
  return (
    <>
      {isVisible && <CreatePost />}
      <Feed />
    </>
  );
}
