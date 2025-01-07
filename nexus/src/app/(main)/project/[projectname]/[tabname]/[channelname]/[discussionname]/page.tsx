import { createClient } from "@/utils/supabase/server";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import InitUser from "@/lib/store/InitUser";
import { headers } from "next/headers";
import { User } from "@supabase/supabase-js";

export default async function DiscussionChat({ params }: { params: { discussionname: string } }) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  //@ts-expect-error
  const { data: data2, error: error2 } = await supabase.from("profiles").select("*").eq("id", data?.user.id).single();
  const headersList = headers();
  const pathname = headersList.get("x-current-path");
  const path = pathname?.split("/");
  const discussionIdentifier = path ? `${path[2]}_${path[3]}_${path[4].split("?")[0]}_${params.discussionname}_discussion` : "";
  console.log("discussionIdentifier", discussionIdentifier);
  const projectName = pathname?.split("/")[2] || "";
  const categoryName = pathname?.split("/")[3] || "";
  const channelName = pathname?.split("/")[4].replace(/%20/g, " ") || "";
  //   console.log(tableName);

  return (
    <>
      <AllChats
        discussionName={params.discussionname}
        identifier={discussionIdentifier}
        isMessage={false}
        isProjectChat={false}
        isDiscussion={true}
      />
      {/* @ts-expect-error */}
      <InitUser user={data?.user as User} profile={data2} />
    </>
  );
}
