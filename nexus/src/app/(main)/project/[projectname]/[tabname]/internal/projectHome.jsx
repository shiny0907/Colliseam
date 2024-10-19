"use client";

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";

export default function ProjectHome() {
  const supabase = createClient();
  const [project, setProject] = useState(null);
  const [projectStats, setProjectStats] = useState([]);

  return (
    <div className="mx-auto h-full w-full p-4">
      <div>
        <div className="flex items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">Good Evening {/* get current time for user for a custom greeting message */}, [name]</h1>
        </div>
      </div>
    </div>
  );
}
