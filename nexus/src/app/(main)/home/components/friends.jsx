import Image from "next/image";
import { createClient } from "@/utils/supabase/server";
import defualtAvatar from "../../../../../public/images/default-jobs.jpg";
import Link from "next/link";

export default async function Friends() {
  const supabase = await createClient();
  const { data: friends, error } = await supabase.rpc("get_friends", { result_limit: 10 });
  if (error) {
    console.error(error);
    return <div>Error loading friends</div>;
  }

  return (
    <>
      <nav className="flex items-center justify-between border-t border-blackLight px-3 pt-5">
        <h1 className={`text-xl font-bold`}>Friends</h1>
        <button className="text-sm opacity-50">View All</button>
      </nav>

      <div className="flex flex-col gap-1">
        {friends.map((data) => (
          <div key={data.id} className="flex w-full items-center justify-between rounded-xl px-3 py-3 hover:bg-blackLight">
            <Link href={`/profile/${data.username}`} className="flex items-center gap-2">
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${data.avatar_url}`}
                alt="UserProfile"
                width={300}
                height={300}
                className="size-12 rounded-full"
              />
              <div className="flex flex-col gap-1">
                <h1 className="text-base font-semibold leading-tight">{data.full_name}</h1>
                <h2 className="text-xs font-medium opacity-75">Online 5 mins ago</h2>
              </div>
            </Link>

            <button className="h-min rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-white hover:text-black">
              Message
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
