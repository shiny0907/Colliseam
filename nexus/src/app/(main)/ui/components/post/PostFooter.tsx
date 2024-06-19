"use client";
import type { footerData } from "./types";
import { IconContext } from "react-icons";
import { useState } from "react";
import { BiBarChartAlt2, BiBookmark, BiComment, BiDownvote, BiUpvote, BiSolidDownvote, BiSolidUpvote, BiSolidBookmark } from "react-icons/bi";

export default function PostFooter({ voteStat, initialUpvote, initialDownvote, initialFavorite, numberOfComments, numberOfViews }: footerData) {
  const iconStyle = {
    className: "text-xl",
  };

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
    <div className="flex flex-row justify-between items-center w-full">
      <div className="flex flex-row">
        {/* VOTING GROUP */}
        <div className="flex flex-row items-center">
          {/* UPVOTE */}
          <button onClick={registerUpvote} className="flex flex-row justify-center items-center hover:bg-blackLight rounded-full h-9 w-9">
            {!upvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffffaa"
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
                fill="#ffffffaa"
                stroke="#ffffffaa"
                strokeWidth="1.75"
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
          <button onClick={registerDownvote} className="flex flex-row justify-center items-center hover:bg-blackLight text-xl rounded-full h-9 w-9">
            {!downvoteState ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20px"
                height="20px"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffffaa"
                strokeWidth="1.75"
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
                fill="#ffffffaa"
                stroke="#ffffffaa"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-big-down"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M15 4v8h3.586a1 1 0 0 1 .707 1.707l-6.586 6.586a1 1 0 0 1 -1.414 0l-6.586 -6.586a1 1 0 0 1 .707 -1.707h3.586v-8a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1z" />
              </svg>
            )}
          </button>
        </div>
        {/* COMMENT BUTTON */}
        <button className="flex flex-row ml-5 hover:bg-blackLight rounded-full items-center h-9 px-2">
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M7.79135 25.2L13.6348 19.3566H23.2C24.3046 19.3566 25.2 18.4611 25.2 17.3566V4.80005C25.2 3.69548 24.3046 2.80005 23.2 2.80005H4.80005C3.69548 2.80005 2.80005 3.69548 2.80005 4.80005V17.3566C2.80005 18.4611 3.69548 19.3566 4.80005 19.3566H7.79135V25.2Z"
              stroke="#ffffffaa"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <data className="ml-1">{numberOfComments}</data>
        </button>
        {/* VIEWS STATS */}
        <div className="flex flex-row ml-5 hover:bg-blackLight rounded-full  items-center h-9 px-2">
          {/* <IconContext.Provider value={iconStyle}>
                        <BiBarChartAlt2/>
                    </IconContext.Provider> */}
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="">
            <path
              d="M17.4341 24.6026V4.39722C17.4341 3.84493 16.9864 3.39722 16.4341 3.39722H11.3662C10.8139 3.39722 10.3662 3.84493 10.3662 4.39722V24.6026M17.4341 24.6026L17.4322 12.396C17.4321 11.8437 17.8799 11.3959 18.4322 11.3959H23.5C24.0523 11.3959 24.5 11.8436 24.5 12.3959V23.6026C24.5 24.1548 24.0523 24.6026 23.5 24.6026H17.4341ZM17.4341 24.6026H10.3662M10.3662 24.6026V18.6026C10.3662 18.0503 9.91845 17.6026 9.36616 17.6026H4.5C3.94772 17.6026 3.5 18.0503 3.5 18.6026V23.6026C3.5 24.1548 3.94771 24.6026 4.5 24.6026H10.3662Z"
              stroke="#ffffffaa"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <data className="ml-1">{numberOfViews}</data>
        </div>
      </div>
      {/* BOOKMARK BUTTON */}

      <button onClick={registerFavorite} className="flex flex-row justify-center items-center hover:bg-blackLight rounded-full h-9 w-9">
        {!favoriteState ? (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#ffffffaa"
              strokeWidth="1.75"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        ) : (
          <svg width="20px" height="20px" viewBox="0 0 28 28" fill="black" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.6001 3.80005C5.6001 3.24776 6.04781 2.80005 6.6001 2.80005H21.4001C21.9524 2.80005 22.4001 3.24776 22.4001 3.80005V24.1325C22.4001 24.5564 21.9057 24.788 21.58 24.5166L14.0001 18.2L6.42019 24.5166C6.09453 24.788 5.6001 24.5564 5.6001 24.1325V3.80005Z"
              stroke="#ffffffaa"
              strokeWidth="1.75"
              strokeLinejoin="round"
              transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
