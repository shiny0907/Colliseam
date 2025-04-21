"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactTimeago from "react-timeago";

import Collaborators from "public/icons/quickfind-collaborators.svg";
import ClockBackwards from "public/icons/quickfind-clock_backward.svg";
import Star from "public/icons/quickfind-star.svg";
import Github from "public/icons/social-githubw.svg";
import { IoIosSearch, IoMdInformationCircleOutline } from "react-icons/io";

export function ProjectsCard({
  name,
  description,
  isPrivate,
  onGithub,
}: {
  name: string;
  description: string;
  isPrivate: boolean;
  onGithub: boolean;
}) {
  const router = useRouter();
  return (
    <div
      className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl border border-blackLighter bg-[#151515] p-5 text-white transition-all hover:bg-blackLight`}
    >
      <div className="">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <div className="max-w-[200px] truncate text-xl font-bold text-white">{name}</div>
              {/* <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/25">{isPrivate ? "Private" : "Public"}</p> */}
            </div>
            {onGithub && <Image src={Github} alt={"Github"} width={20} height={20} />}
          </div>
          <div className="line-clamp-3 font-medium text-white/75">{description}</div>
        </div>
      </div>
      <div className="flex space-x-2">{/* tags */}</div>
      <div className="flex w-full justify-between">
        <div className="flex space-x-2">
          <div className="flex items-center space-x-1">
            <Image
              src={Collaborators}
              alt={"Number of collaborators"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          {/* <div className="flex items-center space-x-1">
            <Image
              src={Star}
              alt={"Number of stars on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div> */}
        </div>
        <button
          onClick={() => router.push(`/project/${name}`)}
          className="rounded-full bg-primary px-4 py-2 text-center text-sm font-bold text-white hover:bg-primaryHover"
        >
          Join
        </button>
      </div>
    </div>
  );
}

export function ProjectCardWTask({ name, numTasks = 0 }: { name: string; numTasks: number }) {
  const router = useRouter();
  return (
    <div
      onClick={() => {
        router.push(`/project/${name}`);
      }}
      className={`flex h-24 w-full cursor-pointer flex-col rounded-xl border border-blackLighter justify-center bg-[#151515] p-5 text-white transition-all hover:bg-blackLight`}
    >
      <div className="flex items-center">
        <div className="flex flex-col space-y-2 text-left">
          <div className="flex w-full items-center space-x-4">
            <Image
              width={80}
              height={80}
              alt="Project avatar"
              className="size-16 rounded-full border border-blackLighter"
              src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/avatar.png`}
            />
            <div className="flex flex-col">
              <p className="truncate text-xl font-bold text-white">{name}</p>
              <p className="text-sm font-semibold text-white/75">{numTasks} tasks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RepositoryCard({
  name,
  description,
  isPrivate,
  link,
  stars,
  owner,
}: {
  name: string;
  description: string;
  isPrivate: boolean;
  link: string;
  stars: string;
  owner: string;
}) {
  const router = useRouter();
  return (
    <div
      className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl border border-blackLighter bg-[#151515] p-5 text-white transition-all hover:bg-blackLight`}
    >
      <div className="flex w-full justify-between">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <div className="max-w-[200px] truncate text-xl font-bold text-white">{name}</div>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => router.push(`/projects/quickfind/repositories/insights/${name}?username=${owner}`)}
                className="rounded-full p-1 text-2xl text-white hover:bg-blackLighter/50"
              >
                <IoMdInformationCircleOutline />
              </button>
            </div>
          </div>
          <div className="line-clamp-3 font-semibold text-white/50">{description}</div>
        </div>
      </div>
      <div className="flex space-x-2">{/* tags */}</div>
      <div className="flex w-full justify-between">
        <div className="flex space-x-2">
          <div className="flex items-center space-x-1">
            <Image
              src={ClockBackwards}
              alt={"Time spent on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Collaborators}
              alt={"Number of collaborators"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Star}
              alt={"Number of stars on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
            <p className="mt-auto">{stars}</p>
          </div>
        </div>
        <Link
          href={`${link}`}
          target="_blank"
          className="rounded-full bg-primary px-4 py-2 text-center text-sm font-bold text-white hover:bg-primaryHover"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
