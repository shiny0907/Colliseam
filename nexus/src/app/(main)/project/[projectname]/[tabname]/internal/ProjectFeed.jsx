'use client'

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";


export default function ProjectFeed({ prjName }) {
  const supabase = createClient();

  const [projectID, setProjectID] = useState("");

  const getProjectInfo = async () => {
    try{
        const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("name", prjName)
        .single();
    
        if (error) {
            console.error(error);
            return;
        }
        setProjectID(data.id);
    } catch (error) {
        console.error(error);
    }
  };

  useEffect(() => {
    const getPrj = async () => {
      await getProjectInfo();
    }
    getPrj();
    // fetchFeed();
  }, []);

  return (
    <PersonalizedFeed project={projectID} initialLimit={5} />
  );
}
