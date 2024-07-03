"use client";
import type { footerData } from "./types";
import { useState } from "react";

import { FaRegCommentAlt } from "react-icons/fa";
import { IoChatboxOutline } from "react-icons/io5";
import { FaRegEye } from "react-icons/fa";
import { toggleSave } from "@/app/(main)/utils/postManagement";
import { createClient } from "@/utils/supabase/client";

export default function PostFooter({
  voteStat,
  initialUpvote,
  initialDownvote,
  initialFavorite,
  numberOfComments,
  numberOfViews,
  postID,
}: footerData) {
  const [upvoteState, setUpvote] = useState(initialUpvote);
  const [downvoteState, setDownvote] = useState(initialDownvote);
  const [favoriteState, setFavorite] = useState(initialFavorite);

  const [voteCount, setVoteCount] = useState(voteStat);

  const supabase = createClient();

  async function registerUpvote() {
    const { data: userData, error: userError } = (await supabase.auth.getUser()) || {};
    if (userError) {
      console.error("error getting user: " + userError);
      return;
    }

    const { error } = await supabase.rpc("toggle_vote", {
      user_id: userData.user.id,
      post_id: postID,
      is_upvote: true,
    });

    if (error) {
      console.error("error toggling vote: " + error);
      return;
    }

    let delta = 0;
    if (downvoteState) {
      delta = 2;
    } else {
      delta = upvoteState ? -1 : 1;
    }

    setUpvote(!upvoteState);
    setDownvote(false);
    setVoteCount(voteCount + delta);
  }

  async function registerDownvote() {
    const { data: userData, error: userError } = (await supabase.auth.getUser()) || {};
    if (userError) {
      console.error("error getting user: " + userError);
      return;
    }

    const { error } = await supabase.rpc("toggle_vote", {
      user_id: userData.user.id,
      post_id: postID,
      is_upvote: false,
    });

    if (error) {
      console.error("error toggling vote: " + error);
      return;
    }

    let delta = 0;
    if (upvoteState) {
      delta = -2;
    } else {
      delta = downvoteState ? 1 : -1;
    }

    setDownvote(!downvoteState);
    setUpvote(false);
    setVoteCount(voteCount + delta);
  }

  async function registerFavorite() {
    const { data: userData, error: userError } = (await supabase.auth.getUser()) || {};
    if (userError) {
      console.error("error getting user: " + userError);
      return;
    }

    await toggleSave(userData.user.id, postID);
    setFavorite(!favoriteState);
  }

  return (
    <div className="flex w-full items-center justify-between opacity-70">
      <div className="flex">
        {/* VOTING GROUP */}
        <div className="flex items-center">
          {/* UPVOTE */}
          <button onClick={registerUpvote} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blackLight">
            {!upvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 28 28"
                fill="none"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-up"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path
                  d="M9 20v-8h-3.586a1 1 0 0 1 -.707 -1.707l6.586 -6.586a1 1 0 0 1 1.414 0l6.586 6.586a1 1 0 0 1 -.707 1.707h-3.586v8a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"
                  className="-translate-x-[0.11rem] -translate-y-[0.13rem] scale-[130%]"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 28 28"
                fill="#fff"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-up"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path
                  d="M9 20v-8h-3.586a1 1 0 0 1 -.707 -1.707l6.586 -6.586a1 1 0 0 1 1.414 0l6.586 6.586a1 1 0 0 1 -.707 1.707h-3.586v8a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"
                  className="-translate-x-[0.11rem] -translate-y-[0.13rem] scale-[130%]"
                />
              </svg>
            )}
          </button>
          {/* STATS */}
          <data className="mx-0.5">{voteCount}</data>
          {/* DOWNVOTE */}
          <button onClick={registerDownvote} className="flex h-9 w-9 items-center justify-center rounded-full text-xl hover:bg-blackLight">
            {!downvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 28 28"
                fill="none"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-down"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path
                  d="M15 4v8h3.586a1 1 0 0 1 .707 1.707l-6.586 6.586a1 1 0 0 1 -1.414 0l-6.586 -6.586a1 1 0 0 1 .707 -1.707h3.586v-8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1z"
                  className="-translate-x-[0.11rem] -translate-y-[0.13rem] scale-[130%]"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 28 28"
                fill="#fff"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-down"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path
                  d="M15 4v8h3.586a1 1 0 0 1 .707 1.707l-6.586 6.586a1 1 0 0 1 -1.414 0l-6.586 -6.586a1 1 0 0 1 .707 -1.707h3.586v-8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1z"
                  className="-translate-x-[0.11rem] -translate-y-[0.13rem] scale-[130%]"
                />
              </svg>
            )}
          </button>
        </div>

        {/* COMMENT BUTTON */}
        <div className="ml-3 flex items-center gap-1 rounded-full px-3 hover:bg-blackLight">
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M7.79111 25.2L13.6346 19.3566H23.1998C24.3044 19.3566 25.1998 18.4611 25.1998 17.3566V4.80005C25.1998 3.69548 24.3044 2.80005 23.1998 2.80005H4.7998C3.69524 2.80005 2.7998 3.69548 2.7998 4.80005V17.3566C2.7998 18.4611 3.69524 19.3566 4.79981 19.3566H7.79111V25.2Z"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -1.7763568394002505e-15, 1.7763568394002505e-15)"
            />
          </svg>
          <data className="flex items-center">{numberOfComments}</data>
        </div>

        {/* VIEWS STATS */}
        <div className="ml-3 flex items-center gap-[0.1rem] rounded-full px-3 hover:bg-blackLight">
          <svg width="20" height="20" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M17.4341 24.6026V4.39722C17.4341 3.84493 16.9864 3.39722 16.4341 3.39722H11.3662C10.8139 3.39722 10.3662 3.84493 10.3662 4.39722V24.6026M17.4341 24.6026L17.4322 12.396C17.4321 11.8437 17.8799 11.3959 18.4322 11.3959H23.5C24.0523 11.3959 24.5 11.8436 24.5 12.3959V23.6026C24.5 24.1548 24.0523 24.6026 23.5 24.6026H17.4341ZM17.4341 24.6026H10.3662M10.3662 24.6026V18.6026C10.3662 18.0503 9.91845 17.6026 9.36616 17.6026H4.5C3.94772 17.6026 3.5 18.0503 3.5 18.6026V23.6026C3.5 24.1548 3.94771 24.6026 4.5 24.6026H10.3662Z"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <data className="ml-1">{numberOfViews}</data>
        </div>
      </div>

      {/* BOOKMARK BUTTON */}
      <button onClick={registerFavorite} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blackLight">
        {!favoriteState ? (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#fff"
              strokeWidth="2"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        ) : (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="black" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#fff"
              fill="#fff"
              strokeWidth="2"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
