"use client";

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { RiArrowRightLine, RiArrowLeftLine } from "react-icons/ri";
import { generateUsername } from "unique-username-generator";
import { useRouter } from "next/navigation";
import NexusLogo from '../../../../public/nexusbrand/nexuslogo.svg'

export default function SetupProfile() {
  const router = useRouter();
  return (
    <div className="w-screen h-screen grid grid-cols-3 text-white">
      <div className="h-full col-span-1 flex flex-col justify-center items-start p-8">
        <h1 className="text-3xl font-bold">Setup Profile</h1>
        <p className="text-gray-500">Create your profile to get started.</p>
      </div>
      <div className="h-full col-span-2">
        {/* Additional content for the right side */}
      </div>
    </div>
  );
}
