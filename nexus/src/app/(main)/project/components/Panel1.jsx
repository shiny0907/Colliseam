import { createClient } from "@/utils/supabase/server";

import Image from "next/image";

import Tag from "@/app/ui/components/Tag";
import { Avatar, AvatarGroup } from "@nextui-org/react";

import styles from "@/app/ui/styles.module.css";
import Default from "../../../../../public/images/default-jobs.jpg";
import Cursor from "../../../../../public/icons/project-cursor.svg";

import { replaceSpaces, replaceUnderscores } from "@/utils/importantfunctions2";

export default async function Panel1({ prjName }) {
  const supabase = createClient();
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

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);

    if (projectError) throw projectError;

    project = projectData[0];
    project.name = replaceUnderscores(project.name);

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

    avatarUrls = await fetchAvatarUrls(project.list_members);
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
          <div className="flex items-center space-x-3">
            <button className="w-5/6 rounded-full border border-gray2 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
              {/* <Image href={Cursor} width={40} height={40} alt='cursor' /> */}
              <h1 className="font-semibold text-white">Request to Join</h1>
            </button>
            <button className="flex w-1/12 items-center justify-center rounded-full border border-gray2 px-5 py-2 font-semibold text-white transition-colors duration-300 ease-in-out hover:bg-gray2">
              ...
            </button>
          </div>
        </div>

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

        <p className="text-lg text-white">${project.budget}</p>
      </div>
      {/* </div> */}
      <div className="w-full border-t border-t-blackLight py-4" />
    </div>
  );
}
