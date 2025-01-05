import { Avatar, AvatarGroup } from "@nextui-org/react";

export default function AvatarGroupSkeleton({ numAvatars }) {
  return (
    <div className="flex w-full flex-col px-5 pt-5">
      <div className="flex flex-col gap-2">
        <h1 className="font-semibold text-white">
          Members <span className="text-white/75"> </span>
        </h1>
        <AvatarGroup className="flex w-full animate-pulse flex-wrap justify-start" max={11} isGrid>
          {[...Array(numAvatars)].map((index) => (
            <Avatar key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/default.jpg`} />
          ))}
        </AvatarGroup>
      </div>
    </div>
  );
}
