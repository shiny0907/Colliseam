import RightPanel from "@/app/(main)/home/components/rightpanel";
import Feed from "@/app/(main)/(community)/nex/[community]/functionality/feed";
import ReplyField from "./components/reply";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export default async function PostPage({ params }: { params: { postID: string } }) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  const { data, error } = await supabase.from("profiles").select(`avatar_url`).eq("id", user?.id).single();

  return (
    <div className="flex flex-grow justify-center text-white">
      <div className="px-[5%] md:px-8 py-4 md:border-x border-blackLight w-full max-w-[750px] md:w-4/5">
        <Link className="flex py-4 items-center" href="/home">
          <svg width="20" height="18" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="inline-block text-lg font-bold ml-2">Back to feed</p>
        </Link>
        <Feed postIDs={[parseInt(params.postID)]} />
        <ReplyField postID={parseInt(params.postID)} avatarUrl={data?.avatar_url} />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
