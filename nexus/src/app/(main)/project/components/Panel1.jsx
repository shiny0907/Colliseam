import { createClient } from "@/utils/supabase/server";
import Panel1Client from "./Panel1Client";
import Image from "next/image";

import Tag from "@/app/ui/components/Tag";
import { avatar, Avatar, AvatarGroup } from "@nextui-org/react";

// import { replaceUnderscores } from "@/utils/importantfunctions2";

export default async function Panel1({ prjName }) {
<<<<<<< HEAD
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
        list_members: [],
        members: {},
    };
    let avatarUrls = [];

    let isMember = false;
=======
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

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);
    const { data: projectMembers, error: projectMembersError } = await supabase
      .from("project_members")
      .select("user_id, profiles (id, username, avatar_url)")
      .eq("project_id", projectData[0].id);

    if (projectError) throw projectError;
    if (projectMembersError) throw projectMembersError;

    project = projectData[0];
    project.name = project.name;
    project.member_ids = projectMembers.map((m) => m.user_id);

    if (project.member_ids?.includes(user?.user.id)) {
      isMember = true;
    }
    console.log("User is a member of the Project:", isMember);

    avatarUrls = projectMembers.map((m) => m.profiles.avatar_url);
  } catch (error) {
    console.error(error);
  }
>>>>>>> 534721e284d2b1fe7847a0c39878947167dabfda

    try {
        const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);

        if (projectError) throw projectError;

        project = projectData[0];
        project.name = project.name;

        if (Object.keys(project.members)?.includes(user?.user.id)) {
            isMember = true;
        }
        console.log("User is a member of the Project:", isMember);

        const fetchAvatarUrls = async (list_members) => {
            const urls = [];
            for (const userID of list_members) {
                try {
                    const { data, error } = await supabase.from("profiles").select("avatar_url").eq("id", userID).single();

                    if (error) throw error;

                    if (data?.avatar_url) {
                        urls.push(data.avatar_url);
                    }
                } catch (error) {
                    console.error(error);
                }
            }
            return urls;
        };

        avatarUrls = await fetchAvatarUrls(Object.keys(project.members));
    } catch (error) {
        console.error(error);
    }

    return (
        <div className="sticky top-0 flex h-screen w-96 flex-shrink-0 flex-col border-l border-blackLight text-white">
            <div className="flex items-center px-5 pt-5">
                <Image
                    width={80}
                    height={80}
                    className="size-16 rounded-full"
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.avatar_url}`}
                />
                <h1 className="ml-3 text-2xl font-bold text-white">{project.name}</h1>
            </div>
            <div className="flex max-w-96 flex-col gap-5 p-5">
                <div className="flex flex-col">
                    <h2 className="mb-2 font-semibold">About</h2>
                    <p className="text-sm font-medium leading-tight text-white/75">{project.description}</p>
                </div>

                <div className="flex flex-col">
                    <h1 className="mb-2 font-semibold">Tags</h1>
                    <div className="mb-5 flex flex-wrap gap-2">
                        {project.tags.map((tag, index) => (
                            <div key={index} className="rounded-full bg-blackLight px-4 py-2 text-sm font-bold">
                                {tag}
                            </div>
                        ))}
                    </div>
                    <Panel1Client isMember={isMember} owner={project.owner} prjName={prjName} tags={project.tags} projectID={project.id} />
                </div>
            </div>
            {/* </div> */}
            <div className="w-full border-t border-t-blackLight" />
            <div className="flex w-full flex-col px-5 pt-5">
                <div className="flex flex-col gap-2">
                    <h1 className="font-semibold text-white">
                        Members <span className="text-white/75">{Object.keys(project.members).length}</span>{" "}
                    </h1>
                    <AvatarGroup className="AvatarGroup flex w-full flex-wrap justify-start" max={11} isGrid>
                        {avatarUrls.map((url, index) => (
                            <Avatar key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
                        ))}
                    </AvatarGroup>
                </div>
            </div>
        </div>
<<<<<<< HEAD
    );
=======
      </div>
      {/* </div> */}
      <div className="w-full border-t border-t-blackLight" />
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
    </div>
  );
>>>>>>> 534721e284d2b1fe7847a0c39878947167dabfda
}
