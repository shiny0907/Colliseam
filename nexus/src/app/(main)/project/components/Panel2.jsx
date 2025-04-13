import { createClient } from "@/utils/supabase/server";
import Panel2Client from "@/app/(main)/project/components/Panel2Client";

export default async function Panel2({ prjName }) {
  const supabase = await createClient();
  let project = {
    id: "",
    created_at: "",
    name: "",
    description: "",
    thumbnail_url: "thumbnail.png",
    owner: "",
    member_ids: [],
    looking_for: "",
    budget: 0,
    tags: [],
    avatar_url: "avatar.png",
  };
  let avatarUrls = [];
  let userid = "";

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

    avatarUrls = projectMembers.map((m) => m.profiles.avatar_url);

    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    userid = data.user.id;
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="flex w-full max-w-[750px] flex-shrink-0 flex-col border border-blackLighter">
      <div className={`flex w-full flex-shrink flex-grow flex-col`}>
        <Panel2Client project={project} userID={userid} />
      </div>
    </div>
  );
}
