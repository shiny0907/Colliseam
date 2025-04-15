import { createClient } from "@/utils/supabase/server";
import Panel1Client from "@/app/(main)/project/components/Panel1Client";
import Image from "next/image";
// import { Suspense } from "react";

// import { Skeleton } from "@heroui/react";
// import AvatarGroupSkeleton from "@/app/(main)/project/components/AvatarGroupSkeleton";

export default async function Panel1({ prjName }: { prjName: string }) {
  const supabase = await createClient();
  const { data: user, error: userError } = await supabase.auth.getUser();
  let project = {
    id: "",
    created_at: "",
    name: "",
    description: "",
    thumbnail_url: "thumbnail.png",
    owner: "",
    budget: 0,
    tags: [] as string[],
    avatar_url: "avatar.png",
    looking_for: "",
    member_ids: [] as string[],
    members: {},
  };
  let avatarUrls: string[] = [];

  let isMember = false;
  let role = "";
  let isLoaded = false;

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName).single();
    const { data: projectMembers, error: projectMembersError } = await supabase
      .from("project_members")
      .select("user_id, role, profiles (id, username, avatar_url)")
      .eq("project_id", projectData?.id!);

    if (projectError) throw projectError;
    if (projectMembersError) throw projectMembersError;

    // @ts-expect-error
    // update types
    project = projectData!;
    project.name = project.name;
    project.member_ids = projectMembers.map((m) => m.user_id);

    if (project.member_ids?.includes(user?.user?.id!)) {
      isMember = true;
      role = projectMembers.find((m) => m.user_id === user?.user?.id!)?.role!;
    }
    avatarUrls = projectMembers.map((m) => m.profiles.avatar_url!);

    isLoaded = true;
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="sticky top-0 flex h-screen w-96 flex-shrink-0 flex-col border-l border-blackLighter text-white">
      <div className="flex items-center px-5 pt-5">
        {/* <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "animate-pulse"} size-16 rounded-full bg-blackLighter`}> */}
        <Image
          width={80}
          height={80}
          alt="Project avatar"
          className="size-16 rounded-full"
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.avatar_url}`}
        />
        {/* </Skeleton> */}
        <h1 className="ml-3 text-2xl font-bold text-white">{project.name}</h1>
      </div>
      <div className="flex max-w-96 flex-col gap-5 p-5">
        <div className="flex flex-col">
          <h2 className="mb-2 font-semibold">About</h2>
          <p className="text-sm font-medium leading-tight text-white/75">{project.description}</p>
        </div>
        {/* <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} />
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} />
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} /> */}

        <div className="flex flex-col">
          <h1 className="mb-2 font-semibold">Tags</h1>
          <div className="mb-5 flex flex-wrap gap-2">
            {/* <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} /> */}
            {project.tags.map((tag, index) => (
              <div
                key={index}
                className={`${!isLoaded && "hidden"} rounded-full bg-primary/15 px-2.5 py-1.5 text-xs text-primary hover:bg-primary/50`}
              >
                {tag}
              </div>
            ))}
          </div>
          <Panel1Client isMember={isMember} role={role} owner={project.owner} tags={project.tags} prjName={project.name} />
        </div>
      </div>
      {/* </div> */}
      <div className="w-full border-t border-t-blackLighter" />
      {isLoaded && (
        <div className="flex w-full flex-col px-5 pt-5">
          <div className="flex flex-col gap-2">
            <h1 className="font-semibold text-white">
              Members <span className="text-white/75">{project.member_ids.length}</span>{" "}
            </h1>
            <div className="flex w-full flex-wrap justify-start gap-2">
              {avatarUrls.map((url, index) => (
                <Image
                  key={index}
                  src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
