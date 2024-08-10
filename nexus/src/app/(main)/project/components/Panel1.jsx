import { createClient } from "@/utils/supabase/server";
import Panel1Client from './Panel1Client';
import Image from "next/image";

import Tag from "@/app/ui/components/Tag";
import { Avatar, AvatarGroup } from "@nextui-org/react";
import { HiDotsHorizontal } from "react-icons/hi";

// import { replaceUnderscores } from "@/utils/importantfunctions2";

export default async function Panel1({ prjName }) {
  const supabase = createClient();
  const {data: user, error: userError} = await supabase.auth.getUser();
  let project = {
    id: "",
    created_at: "",
    name: "",
    description: "",
    thumbnail_url: "thumbnail.png",
    owner: "",
    list_members: [],
    looking_for: "",
    budget: 0,
    tags: [],
    avatar_url: "avatar.png",
  };
  let avatarUrls = [];

  let isMember = false;
  
  

  

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);

    if (projectError) throw projectError;

    project = projectData[0];
    project.name = (project.name);

    // console.log("Project members:", project.list_members);
    // console.log("User ID:", user?.user.id);

    if (project.list_members?.includes(user?.user.id)) {
      isMember = true;
    }
    console.log('User is a member of the Project:', isMember);

    const fetchAvatarUrls = async (list_members) => {
      const urls = [];
      for (const userID of list_members) {
        try {
          const { data, error } = await 
          supabase.from("profiles")
          .select("avatar_url")
          .eq("id", userID)
          .single();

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

    avatarUrls = await fetchAvatarUrls(project.list_members);
    // console.log('Avatar URLs:', avatarUrls);
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="top-0 flex h-screen w-[25rem] flex-shrink-0 flex-col border border-blackLight">
      <div className="flex items-center px-4 pt-4">
        <Image
          width={`80`}
          height={`80`}
          className="rounded-full border-4 border-black"
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/${project.avatar_url}`}
        />
        <h1 className="ml-2 mt-2 text-xl font-bold text-white">{project.name}</h1>
      </div>
      <div className="flex max-w-[25rem] flex-col space-y-4 p-4">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold text-white">About</h1>
          <p className="text-base font-medium leading-tight text-gray2">{project.description}</p>
        </div>

        <div className="flex flex-col space-y-2">
          <h1 className="text-lg font-semibold text-white">Tags</h1>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag, index) => (
              <Tag key={index} name={tag} backgroundColor="blackLight" textColor="white" className={`font-medium`} />
            ))}
          </div>
          <Panel1Client isMember={isMember} owner={project.owner} prjName={prjName} tags={project.tags}/>
        </div>

        
      </div>
      {/* </div> */}
      <div className="w-full border-t border-t-blackLight" />
      <div className="w-full flex flex-col px-4 pt-4">
        <div className="flex flex-col space-y-2">
          <h1 className="text-lg font-semibold text-white">
            Members <span className="text-gray2">{project.list_members.length}</span>{" "}
          </h1>
          <div className="flex flex-wrap gap-2">
            <AvatarGroup max={50} isGrid>
              {avatarUrls.map((url, index) => (
                <Avatar size="md" key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
              ))}
            </AvatarGroup>
          </div>
        </div>

        {/* <p className="text-lg text-white">Budget - ${project.budget}</p> */}
      </div>
    </div>
  );
}
