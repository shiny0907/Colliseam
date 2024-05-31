'use client'
import { BiUpvote, BiDownvote } from "react-icons/bi";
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
  comments,
  numViews,
  images,
  flairs,
  content,
  id
}) {
  let postID = id
  console.log('post id: ', postID)

  const supabase = createClient();


  let [upvotes, setUpvotes] = useState(numUpvotes);
  let [downvotes, setDownvotes] = useState(numDownvotes);

  const onUpvote = async () => {
    setUpvotes(upvotes++);
    try {
      console.log('onUpvote called. Upvotes: ' + upvotes)
      const { error } = await supabase.from('posts').update({
        num_upvotes: upvotes
      }).eq('author', 'a1983a9e-dbd9-4b28-a255-3f395627c8ce').select()
      // console.log(error.message)
      if (error) throw error
    } catch (error) {
      console.log('Error updating upvotes: ', error.message)
    }
  }
  

  useEffect( () => {
    

    onUpvote()
  }, [upvotes])
  return (
    <div className="flex flex-col w-full bg-white border-b border-gray-200 ">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center">
          <img
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${communityIcon}`}
            alt="Community Icon"
            className="w-10 h-10 rounded-full"
          />
          <div className="flex flex-col ml-2">
            <span className={`text-lg font-semibold text-black leading-none`}>{communityName}</span>
            <span className="text-[12px] text-gray-400 leading-none">{datePosted}</span>
          </div>
          <ul className="flex ml-4">
            {flairs.map((flair, index) => (
              <li key={index} className="text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2 py-1 mr-2">
                {flair}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="p-4">
        <h1 className="text-lg text-zinc-800 font-semibold">{title}</h1>
        <p className="text-sm font-medium text-gray-600 mt-2">{content}</p>
        {images.length > 0 &&
          (images.length == 1 || images.length > 4 ? (
            <img src={images[0]} alt="Post Image" className="w-full h-64 object-cover mt-4 rounded-lg" />
          ) : (
            <div className="grid grid-cols-2 gap-4 mt-4">
              {images.map((image, index) => (
                <img key={index} src={image} alt="Post Image" className="w-full h-32 object-cover rounded-lg"/>
              ))}
            </div>
          ))}
      </div>
      <div className="flex items-center justify-between p-4 ">
        <div className="flex items-center">
          <span className="text-sm font-semibold text-gray-600 ml-2">Posted by {authorUsername}</span>
        </div>
        <div className="flex items-center text-gray-500">
          <span className="text-sm mr-3 leading-none flex items-center">
            <button onClick={() => setUpvotes(upvotes++)} className="mr-1">
              <BiUpvote />
            </button>
            {upvotes}
          </span>
          <span className="text-sm mr-3 leading-none flex items-center">
            <button onClick={() => setDownvotes(downvotes++)} className="mr-1">
              <BiDownvote />
            </button>
            {downvotes}
          </span>
          <span className="text-sm mr-3 leading-none flex items-center">
            <IoStatsChart className="mr-1" />
            {numViews}
          </span>
          <span className="text-sm leading-none flex items-center">
            <button className="mr-1">
              <GoComment />
            </button>
            {comments.length}
          </span>
        </div>
      </div>
    </div>
  );
}
