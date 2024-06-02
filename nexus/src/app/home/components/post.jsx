"use client";
import { BiUpvote, BiDownvote, BiSolidUpvote, BiSolidDownvote } from "react-icons/bi";
import { GoComment } from "react-icons/go";
import { IoStatsChart } from "react-icons/io5";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

export default function Post({
  datePosted,
  authorID,
  authorName,
  authorUsername,
  title,
  communityName,
  communityIcon,
  numUpvotes,
  numDownvotes,
  isUpvoted,
  isDownvoted,
  comments,
  numViews,
  images,
  flairs,
  content,
  id,
  isAd,
}) {
  const supabase = createClient();

  let [upvotes, setUpvotes] = useState(numUpvotes);
  let [downvotes, setDownvotes] = useState(numDownvotes);

  const onUpvote = async () => {
    setUpvotes(upvotes++);
    try {
      console.log("onUpvote called. Upvotes: " + upvotes);
      const { error } = await supabase
        .from("posts")
        .update({
          num_upvotes: upvotes,
        })
        .eq("author", "a1983a9e-dbd9-4b28-a255-3f395627c8ce")
        .select();
      // console.log(error.message)
      if (error) throw error;
    } catch (error) {
      console.log("Error updating upvotes: ", error.message);
    }
  };

  useEffect(() => {
    onUpvote();
  }, [upvotes]);
  return (
    <div className="flex flex-col w-full bg-white border-b border-borderColor">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center w-full">
          <img
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${communityIcon}`}
            alt="Community Icon"
            className="w-9 h-9 rounded-full"
          />
          <div className="flex flex-col ml-2 space-y-[1px]">
            <div className="flex flex-row items-center">
              <span className={`text-lg font-bold text-textColor leading-none`}>{communityName}</span>
              <ul className="flex ml-2 self-start	">
                {flairs.map((flair, index) => (
                  <li key={index} className="text-xs font-medium text-textColor bg-gray rounded-xl px-3 py-1 mr-2">
                    {flair}
                  </li>
                ))}
              </ul>
              {isAd && <span className="text-xs font-medium text-textColor bg-gray rounded-xl px-2 py-1 self-start	">Ad</span>}
            </div>
            <span className="text-[12px] text-textColor font-semibold text-opacity-50 leading-none">{datePosted}</span>
          </div>
        </div>
      </div>
      <div className="px-4">
        <h1 className="text-base text-textColor font-bold">{title}</h1>
        <p className="text-sm font-medium text-textColor">{content}</p>
        {images.length === 1 && <img src={images[0]} alt="Post Image" className="w-full h-96 object-cover mt-4 rounded-2xl" />}
        {images.length === 2 && (
          <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl h-96 overflow-hidden">
            {images.map((image, index) => (
              <img key={index} src={image} alt="Post Image" className="w-full h-full object-cover" />
            ))}
          </div>
        )}
        {images.length === 3 && (
          <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
            <img src={images[0]} alt="Post Image" className="w-full h-96 object-cover" />
            <div className="grid grid-rows-2 gap-[0.1rem] h-96">
              <img src={images[1]} alt="Post Image" className="w-full h-full object-cover" />
              <img src={images[2]} alt="Post Image" className="w-full h-full object-cover" />
            </div>
          </div>
        )}
        {images.length >= 4 && (
          <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
            {images.slice(0, 4).map((image, index) => (
              <img key={index} src={image} alt="Post Image" className="w-full h-48 object-cover" />
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between p-4 ">
        <div className="flex items-center w-full text-textColor font-medium text-sm">
          <span className="mr-1 leading-none flex items-center">
            <button onClick={() => setUpvotes(upvotes++)} className="mr-1 text-lg">
              {isUpvoted ? <BiSolidUpvote /> : <BiUpvote />}
            </button>
            {numUpvotes - numDownvotes}
          </span>
          <span className="mr-3 leading-none flex items-center">
            <button onClick={() => setDownvotes(downvotes++)} className="text-lg">
              {isDownvoted ? <BiSolidDownvote /> : <BiDownvote />}
            </button>
          </span>
          <span className="mr-3 leading-none flex items-center">
            <svg width="18px" height="18px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
              <path
                d="M17.4341 24.6026V4.39722C17.4341 3.84493 16.9864 3.39722 16.4341 3.39722H11.3662C10.8139 3.39722 10.3662 3.84493 10.3662 4.39722V24.6026M17.4341 24.6026L17.4322 12.396C17.4321 11.8437 17.8799 11.3959 18.4322 11.3959H23.5C24.0523 11.3959 24.5 11.8436 24.5 12.3959V23.6026C24.5 24.1548 24.0523 24.6026 23.5 24.6026H17.4341ZM17.4341 24.6026H10.3662M10.3662 24.6026V18.6026C10.3662 18.0503 9.91845 17.6026 9.36616 17.6026H4.5C3.94772 17.6026 3.5 18.0503 3.5 18.6026V23.6026C3.5 24.1548 3.94771 24.6026 4.5 24.6026H10.3662Z"
                stroke="#1E1E1E"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {numViews}
          </span>
          <span className="leading-none flex items-center">
            <button className="mr-1">
              <svg width="18px" height="18px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M7.79135 25.2L13.6348 19.3566H23.2C24.3046 19.3566 25.2 18.4611 25.2 17.3566V4.80005C25.2 3.69548 24.3046 2.80005 23.2 2.80005H4.80005C3.69548 2.80005 2.80005 3.69548 2.80005 4.80005V17.3566C2.80005 18.4611 3.69548 19.3566 4.80005 19.3566H7.79135V25.2Z"
                  stroke="#1E1E1E"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {comments.length}
          </span>
          <button className="ml-auto">
            <svg width="18px" height="18px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
                stroke="#1E1E1E"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
