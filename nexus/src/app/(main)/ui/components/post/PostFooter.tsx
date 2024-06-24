"use client";
import type { footerData } from "./types";
import { useState } from "react";

import { FaRegCommentAlt } from "react-icons/fa";
import { FaRegEye } from "react-icons/fa6";

export default function PostFooter({
  voteStat,
  initialUpvote,
  initialDownvote,
  initialFavorite,
  numberOfComments,
  numberOfViews,
  postID,
}: footerData) {
  let [upvoteState, setUpvote] = useState(initialUpvote);
  let [downvoteState, setDownvote] = useState(initialDownvote);
  let [favoriteState, setFavorite] = useState(initialFavorite);

  // add supabase posts
  async function registerUpvote() {
    setUpvote(!upvoteState);
    setDownvote(false);
  }
  async function registerDownvote() {
    setUpvote(false);
    setDownvote(!downvoteState);
  }
  async function registerFavorite() {
    setFavorite(!favoriteState);
  }

  return (
    <div className="flex justify-between items-center w-full opacity-70">
      <div className="flex">
        {/* VOTING GROUP */}
        <div className="flex items-center">
          {/* UPVOTE */}
          <button onClick={registerUpvote} className="flex justify-center items-center hover:bg-blackLight rounded-full h-9 w-9">
            {!upvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-up"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M9 20v-8h-3.586a1 1 0 0 1 -.707 -1.707l6.586 -6.586a1 1 0 0 1 1.414 0l6.586 6.586a1 1 0 0 1 -.707 1.707h-3.586v8a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="#fff"
                stroke="#fff"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-up"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M9 20v-8h-3.586a1 1 0 0 1 -.707 -1.707l6.586 -6.586a1 1 0 0 1 1.414 0l6.586 6.586a1 1 0 0 1 -.707 1.707h-3.586v8a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
              </svg>
            )}
          </button>
          {/* STATS */}
          <data className="mx-0.5">{voteStat}</data>
          {/* DOWNVOTE */}
          <button onClick={registerDownvote} className="flex justify-center items-center hover:bg-blackLight text-xl rounded-full h-9 w-9">
            {!downvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-down"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M15 4v8h3.586a1 1 0 0 1 .707 1.707l-6.586 6.586a1 1 0 0 1 -1.414 0l-6.586 -6.586a1 1 0 0 1 .707 -1.707h3.586v-8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1z" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="#fff"
                stroke="#fff"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-down "
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M15 4v8h3.586a1 1 0 0 1 .707 1.707l-6.586 6.586a1 1 0 0 1 -1.414 0l-6.586 -6.586a1 1 0 0 1 .707 -1.707h3.586v-8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1z" />
              </svg>
            )}
          </button>
        </div>

        {/* COMMENT BUTTON */}
        <a className="flex items-center ml-4 hover:bg-blackLight rounded-full px-3 gap-1" href={`/post/${postID}`}>
          <FaRegCommentAlt className="size-5" />
          <data className="flex items-center">{numberOfComments}</data>
        </a>

        {/* VIEWS STATS */}
        <div className="flex items-center ml-4 hover:bg-blackLight rounded-full px-3 gap-[0.1rem]">
          <FaRegEye className="size-5" />

          <data className="ml-1">{numberOfViews}</data>
        </div>
      </div>

      {/* BOOKMARK BUTTON */}
      <button onClick={registerFavorite} className="flex justify-center items-center hover:bg-blackLight rounded-full h-9 w-9">
        {!favoriteState ? (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#fff"
              strokeWidth="1.85"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        ) : (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="black" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#fff"
              strokeWidth="1.85"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
