import Link from "next/link";

import ProjectItem from "./projectitem.jsx";
import { FaChevronDown } from "react-icons/fa";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LeftPnlProjects() {
  const supabase = createClient();

  const [signedIn, setSignedIn] = useState(false);
  const [projects, setProjects] = useState([]);

  const checkSignedIn = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        setSignedIn(true);
      } else {
        setSignedIn(false);
      }

      if (error) throw error;
    } catch (error) {
      console.error(error);
    }
  };

  const getProjects = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();
      const { data: projectData, error: projectError } = await supabase.from("projects").select("name, avatar_url, id").eq("owner", data?.user.id);

      if (projectData) {
        setProjects(projectData || []);
        // console.log(projectData);
      }

      if (error) {
        throw error;
      }
      if (projectError) {
        throw projectError;
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    checkSignedIn();
    if (signedIn === true) {
      getProjects();
    }
  }, [signedIn]);

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-t-blackLight px-2.5 pt-4">
      {projects.slice(0, 3).map((prj) => (
        <ProjectItem key={prj.id} name={prj.name} title={prj.name} image={prj.avatar_url} />
      ))}
      {projects.length === 0 && <h1 className="w-min text-sm">No projects to show</h1>}
    </div>
  );
}
