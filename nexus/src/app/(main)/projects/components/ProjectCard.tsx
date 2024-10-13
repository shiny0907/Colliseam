"use client";

import { createClient } from "@/utils/supabase/client";

import Link from "next/link";
import { useState, useEffect } from "react";

import Image from "next/image";
import Tag from "@/app/ui/components/Tag";
import ProjectMembers from "@/app/(main)/projects/components/ProjectMembersAvatars";
import LinesEllipsis from "react-lines-ellipsis";

export default function ProjectCard({
  name,
  owner,
  description,
  userMembers,
  tags,
  thumbnail_url,
  budget,
}: {
  name: string;
  owner: string;
  description: string;
  userMembers: any[];
  tags: string[];
  thumbnail_url: string;
  budget: number;
}) {
  if (description.length >= 130) {
    description = description.slice(0, 130) + "...";
  }

  console.log("Logs " + name, owner, description, userMembers, tags, thumbnail_url, budget);

  const supabase = createClient();
  let [ownerUsername, setOwnerUsername] = useState("...");
  // let memberUsernames = []

  useEffect(() => {
    async function fetchUsers() {
      try {
        const { data: ownerData, error } = await supabase.from("profiles").select("username").eq("id", owner);
        if (error) {
          console.error(error);
          throw error;
        }
        // console.log('ownerData: ', ownerData)
        // console.log('ownerData.username: ', ownerData[0]?.username)

        ownerUsername = ownerData[0]?.username;
        setOwnerUsername(ownerData[0]?.username);
        // console.log('ownerUsername: ', ownerUsername)
      } catch (error) {
        console.error(error);
      }
    }
    fetchUsers();
  }, [owner]);

  return (
    <Link
      href={`/project/${name}`}
      className="flex max-w-[20rem] shrink-0 select-none flex-col rounded-2xl border border-blackLight text-white hover:bg-blackLight/40"
    >
      <div className="w-full max-w-full">
        {thumbnail_url && (
          <Image
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${thumbnail_url}`}
            alt={name}
            width={400}
            height={220}
            className="h-[180px] w-full rounded-t-2xl object-cover object-center"
          />
        )}
        {!thumbnail_url && (
          <div className="shimmer h-40 w-full rounded-t-3xl bg-blackLight">
            <p className="p-5 text-center text-white">No Thumbnail</p>
          </div>
        )}
      </div>

      <div className="flex max-w-full flex-grow flex-col p-5">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-white">{name}</h1>
          <p className="text-base font-medium text-white opacity-75">{ownerUsername}</p>
        </div>
        <div className="flex flex-grow flex-col text-sm">
          <div className="pt-3 text-white opacity-75">
            <LinesEllipsis text={description} maxLine="3" ellipsis="..." trimRight basedOn="letters" />
          </div>
          <div className="flex flex-wrap gap-1 pt-3">
            {tags?.map((tag, index) => <Tag key={index} backgroundColor="blackLight" textColor="white" name={tag} link={"/"} className={""} />)}
          </div>
        </div>
        <div className="mt-auto flex w-full items-center pt-3">
          <div className="flex">
            <ProjectMembers memberUsernames={userMembers} />
          </div>
          <div className="ml-auto">
            <p>${budget}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
