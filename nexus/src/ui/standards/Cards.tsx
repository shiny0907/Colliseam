import Image from "next/image";
import ReactTimeago from "react-timeago";

export function RecentPosts({
  username,
  avatar_url,
  date,
  tags,
  type,
  content,
  upvotes,
  numComments,
}: {
  username: string;
  avatar_url: string;
  date: Date;
  tags: string[];
  type: string;
  content: string;
  upvotes: number;
  numComments: number;
}) {
  return (
    <div className="w-max-[20rem] flex flex-col space-y-4 rounded-xl border border-blackLighter bg-blackLight p-4 text-white">
      <div className="flex space-x-2">
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_url}`}
          alt={username}
          width={40}
          height={40}
          className="size-10 rounded-full"
        />

        <div className="flex flex-col space-x-1">
          <div className="flex space-x-2">
            <h1 className="text-lg font-bold text-white">{username}</h1>
            <ReactTimeago date={date} className="text-white/50" />
          </div>
          <div className="rounded-full bg-primary p-1 text-xs font-bold text-white">{type}</div>
        </div>
      </div>
      <div className="text-sm">{content}</div>
    </div>
  );
}
