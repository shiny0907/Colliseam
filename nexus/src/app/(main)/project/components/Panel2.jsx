import { createClient } from "@/utils/supabase/server";

import Image from "next/image";

import Panel2Client from "@/app/(main)/project/components/Panel2Client";

import styles from "@/app/ui/styles.module.css";

export default async function Panel2({ prjName }) {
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
  let userid = "";

  try {
    const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("name", prjName);

    if (projectError) throw projectError;

    project = projectData[0];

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

    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    userid = data.user.id;
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="top-0 flex h-screen w-[35rem] flex-shrink-0 flex-col overflow-y-scroll border border-blackLight">
      <div className={`flex w-full flex-shrink flex-grow flex-col overflow-y-scroll ${styles.scroll}`}>
        <Panel2Client project={project} userID={userid} />
      </div>
    </div>
  );
}
