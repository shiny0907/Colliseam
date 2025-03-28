import { createClient } from "@/utils/supabase/server";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import InitUser from "@/lib/store/InitUser";
import { User } from "@supabase/supabase-js";
import type { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: Promise<{ discussionname: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata(
  { params, searchParams }: { params: Promise<{ discussionname: string }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> },
  parent?: ResolvingMetadata | undefined,
): Promise<Metadata> {
  const { discussionname } = await params;

  return {
    title: "Colliseam | Discussion - " + discussionname,
  };
}

export default async function DiscussionChat({ params, searchParams }: Props) {
  const { id } = await searchParams;
  const encodedId = id;
  const decodedId = encodedId ? atob(encodedId as string) : null;
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw error;
  const { data: data2, error: error2 } = await supabase.from("profiles").select("*").eq("id", user?.id!).single();
  if (error2) throw error2;

  return (
    <>
      {/* @ts-expect-error */}
      <AllChats chat_id={decodedId} isDiscussion={true} />
      {/* @ts-expect-error */}
      <InitUser user={user as User} profile={data2} />
    </>
  );
}
