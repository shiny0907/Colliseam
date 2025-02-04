import { createClient } from "@/utils/supabase/server";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import InitUser from "@/lib/store/InitUser";
import { User } from "@supabase/supabase-js";
export default async function DiscussionChat({ params, searchParams }: { params: number; searchParams: any }) {
  const encodedId = searchParams?.id;
  const decodedId = encodedId ? atob(encodedId) : null;

  const { data, error } = await createClient().auth.getUser();
  // @ts-expect-error
  const { data: data2, error: error2 } = await createClient().from("profiles").select("*").eq("id", data?.user?.id).single();

  return (
    <>
      {/* @ts-expect-error */}
      <AllChats chat_id={decodedId} isDiscussion={true} />
      {/* @ts-expect-error */}
      <InitUser user={data?.user as User} profile={data2} />
    </>
  );
}
