import { createClient } from "@/utils/supabase/server";
import Panel1Client from "@/app/(main)/project/components/Panel1Client";
import Image from "next/image";

import { Avatar, AvatarGroup, Skeleton } from "@nextui-org/react";
import AvatarGroupSkeleton from "@/app/(main)/project/components/AvatarGroupSkeleton";

// import { replaceUnderscores } from "@/utils/importantfunctions2";

export default async function Panel1({ prjName }) {
  const supabase = createClient();
  const { data: user, error: userError } = await supabase.auth.getUser();
  let project = {
    id: "",
    created_at: "",
    name: "",
    description: "",
    thumbnail_url: "thumbnail.png",
    owner: "",
    budget: 0,
    tags: [],
    avatar_url: "avatar.png",
    looking_for: "",
    member_ids: [],
    members: {},
  };
  let avatarUrls = [];

  let isMember = false;
  let role = "";
  let isLoaded = false;
  //   console.log("Pane1 Loaded", isLoaded);

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);
    const { data: projectMembers, error: projectMembersError } = await supabase
      .from("project_members")
      .select("user_id, role, profiles (id, username, avatar_url)")
      .eq("project_id", projectData[0].id);

    if (projectError) throw projectError;
    if (projectMembersError) throw projectMembersError;

    project = projectData[0];
    project.name = project.name;
    project.member_ids = projectMembers.map((m) => m.user_id);

    if (project.member_ids?.includes(user?.user.id)) {
      isMember = true;
      role = projectMembers.find((m) => m.user_id === user?.user.id)?.role;
    }
    console.log("User is a member of the Project:", isMember);
    console.log("User's role in the project:", role);
    avatarUrls = projectMembers.map((m) => m.profiles.avatar_url);

    isLoaded = true;
    // console.log("Pane1 Loaded", isLoaded);
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="sticky top-0 flex h-screen w-96 flex-shrink-0 flex-col border-l border-blackLight text-white">
      <div className="flex items-center px-5 pt-5">
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "animate-pulse"} size-16 rounded-full bg-blackLighter`}>
          <Image
            width={80}
            height={80}
            className="size-16 rounded-full"
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.avatar_url}`}
          />
        </Skeleton>
        <h1 className="ml-3 text-2xl font-bold text-white">{project.name}</h1>
      </div>
      <div className="flex max-w-96 flex-col gap-5 p-5">
        <div className="flex flex-col">
          <h2 className="mb-2 font-semibold">About</h2>
          <p className="text-sm font-medium leading-tight text-white/75">{project.description}</p>
        </div>
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} />
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} />
        <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} my-2 hidden w-full bg-blackLighter`} />

        <div className="flex flex-col">
          <h1 className="mb-2 font-semibold">Tags</h1>
          <div className="mb-5 flex flex-wrap gap-2">
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && "shimmer visible"} hidden rounded-full bg-blackLighter px-4 py-2`} />
            {project.tags.map((tag, index) => (
              <div key={index} className={`${!isLoaded && "hidden"} rounded-full bg-blackLight px-4 py-2 text-sm font-bold`}>
                {tag}
              </div>
            ))}
          </div>
          <Panel1Client isMember={isMember} role={role} owner={project.owner} prjName={prjName} tags={project.tags} projectID={project.id} />
        </div>
      </div>
      {/* </div> */}
      <div className="w-full border-t border-t-blackLight" />
      {!isLoaded && <AvatarGroupSkeleton numAvatars={11} />}
      {isLoaded && (
        <div className="flex w-full flex-col px-5 pt-5">
          <div className="flex flex-col gap-2">
            <h1 className="font-semibold text-white">
              Members <span className="text-white/75">{project.member_ids.length}</span>{" "}
            </h1>
            <AvatarGroup className="AvatarGroup flex w-full flex-wrap justify-start" max={11} isGrid>
              {avatarUrls.map((url, index) => (
                <Avatar key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
              ))}
            </AvatarGroup>
          </div>
        </div>
      )}
    </div>
  );
}
