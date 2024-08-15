"use client";
import { headerData } from "./types";
import PlusIcon from "./icons/Plus.svg";
import ArrowDownIcon from "./icons/Arrow-down.svg";
import { useState } from "react";
import TagsMenu from "./TagsMenu";
import Image from "next/image";
import ayan from "./ayan.jpg";
import { FaBullseye } from "react-icons/fa";
export default function header({
  username,
  tags,
  time,
  profilePicture,
  allTags,
  setTags,
  postTypes,
  postType,
  setPostType,
}: headerData) {
  const [displayTypes, toggleTypes] = useState(false);
  const [displayMenu, toggleMenu] = useState(false);
  return (
    <div className="flex flex-row w-full relative">
      {/* pfp */}
      <Image
        src={ayan}
        width={50}
        height={50}
        alt="pfp"
        className="rounded-full size-14 object-cover flex-none"
      />

      {/* name + time */}
      <div className="flex flex-col ml-2 w-auto">
        <div className="flex flex-row items-center">
          <h1 className="text-lg font-bold">{username}</h1>
          <time className="text-sm text-white/50 ml-2">{time}</time>
        </div>

        {/* dropdown menu + tags*/}
        <div className="flex flex-row flex-wrap gap-2 mt-0.5 relative w-auto items-center">
          <div className="relative">
            <button
              type="button"
              className="bg-[#2746E6] rounded-full h-7 px-3 text-sm flex flex-row items-center"
              onClick={() => toggleTypes(!displayTypes)}
            >
              {postType === "" ? (
                <>
                  Type of post <ArrowDownIcon className="ml-1 size-3" />
                </>
              ) : (
                postType
              )}
            </button>
            {displayTypes && (
              <div className="absolute p-2 mt-2 rounded-xl bg-[#111111] text-white border border-white/10 z-10">
                {postTypes.map((type, index) => {
                  return (
                    <button
                      key={index}
                      type="button"
                      className="py-1 px-3 w-full text-sm font-semibold text-left hover:bg-[#222222] rounded-xl"
                      onClick={() => {
                        setPostType(type.name);
                        toggleTypes(false);
                      }}
                    >
                      {type.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {tags.map((tagName, i) => {
            return (
              <div
                key={i}
                className="bg-[#222222] rounded-full p-1 px-3 text-sm flex-none flex flex-row items-center"
              >
                {tagName}
                <button
                  type="button"
                  className="ml-2"
                  onClick={() => {
                    setTags(tags.filter((name) => (name != tagName)));
                  }}
                >
                  <PlusIcon className="size-3 rotate-45"/>
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="bg-[#222222] rounded-full h-7 px-3 text-sm flex flex-row items-center"
            onClick={() => toggleMenu(!displayMenu)}
          >
            <PlusIcon className="size-3" />
            <p className="ml-2">Add tag</p>
          </button>
          {tags.length < 2 && (
            <p className="text-white/75 text-sm">Minimum 2 tags, Maximum 5</p>
          )}
        </div>
      </div>
      {displayMenu && (
        <TagsMenu
          allTags={allTags}
          tags={tags}
          setTags={setTags}
          toggleMenu={toggleMenu}
        />
      )}
    </div>
  );
}
