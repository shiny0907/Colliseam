"use client";
import type { HeaderData, TagsContextValue } from "./types";
import { TagsContext } from "./Contexts";
import { useContext } from "react";
import { useState } from "react";
import TagsMenu from "./TagsMenu";
import Image from "next/image";

export default function Header({ username, time, profilePicture, postTypes, postType, setPostType }: HeaderData) {
  const [displayTypes, toggleTypes] = useState(false);
  const [displayMenu, toggleMenu] = useState(false);
  const { postTags, setPostTags } = useContext<TagsContextValue>(TagsContext);

  return (
    <div className="relative flex w-full flex-row">
      <Image src={profilePicture} width={50} height={50} alt="pfp" className="size-14 flex-none rounded-full object-cover" />

      <div className="ml-2 flex w-auto flex-col">
        <div className="flex flex-row items-center">
          <h1 className="text-base font-bold">{username}</h1>
          <time className="ml-2 text-sm text-white/50">{time}</time>
        </div>

        <div className="relative mt-0.5 flex w-auto flex-row flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              className="flex h-7 flex-row items-center rounded-full bg-primary px-2 py-1 text-xs"
              onClick={() => toggleTypes(!displayTypes)}
            >
              {postType === "" ? (
                <>
                  Type of post
                  <svg width="11" height="7" viewBox="0 0 11 7" fill="none" xmlns="http://www.w3.org/2000/svg" className="ml-1 size-3">
                    <path d="M1 1.43896L5.50073 5.56097L10 1.43896" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </>
              ) : (
                postType
              )}
            </button>
            {displayTypes && (
              <div className="fixed z-10 w-40 mt-2 flex flex-col gap-0.5 rounded-xl border border-white/10 bg-black p-2 text-white">
                {postTypes.map((typeName, typeIndex) => {
                  return (
                    <button
                      key={typeIndex}
                      type="button"
                      className="w-full text-nowrap rounded-lg px-2 py-1.5 text-left text-sm font-semibold hover:bg-blackLight"
                      onClick={() => {
                        setPostType(typeName);
                        toggleTypes(false);
                      }}
                    >
                      {typeName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {postTags.map((tagName, tagIndex) => {
            return (
              <div key={tagIndex} className="flex flex-none flex-row items-center rounded-full bg-blackLight p-1 px-3 text-sm">
                {tagName}
                <button
                  type="button"
                  className="ml-2"
                  onClick={() => {
                    setPostTags(postTags.filter((item) => item != tagName));
                  }}
                >
                  <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-3 rotate-45">
                    <path d="M6.0002 1.7L6.0002 11.3M10.8002 6.5L1.2002 6.5" stroke="white" stroke-width="2" stroke-linecap="round" />
                  </svg>
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="flex h-7 flex-row items-center rounded-full bg-blackLight px-2 py-1 text-xs"
            onClick={() => toggleMenu(!displayMenu)}
          >
            <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-3">
              <path d="M6.0002 1.7L6.0002 11.3M10.8002 6.5L1.2002 6.5" stroke="white" stroke-width="2" stroke-linecap="round" />
            </svg>
            <p className="ml-2">Add tag</p>
          </button>
          {postTags.length < 1 && <p className="text-sm text-white/75">Maximum 5 tags</p>}
        </div>
      </div>
      {displayMenu && <TagsMenu toggleMenu={toggleMenu} />}
    </div>
  );
}
