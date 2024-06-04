'use client'
import type { footerData } from "./types";
import { IconContext } from "react-icons"
import { useState } from "react"
import { 
    BiBarChartAlt2, 
    BiBookmark, 
    BiComment, 
    BiDownvote, 
    BiUpvote, 
    BiSolidDownvote, 
    BiSolidUpvote, 
    BiSolidBookmark
} from "react-icons/bi";


export default function PostFooter({ voteStat, initialUpvote, initialDownvote, initialFavorite, numberOfComments, numberOfViews }:footerData) {
    const iconStyle = {
        className:"text-xl"
    }
    
    let [upvoteState, setUpvote] = useState(initialUpvote)
    let [downvoteState, setDownvote] = useState(initialDownvote)
    let [favoriteState, setFavorite] = useState(initialFavorite)

    // add supabase posts 
    async function registerUpvote() {
        setUpvote(!upvoteState)
        setDownvote(false)
    }
    async function registerDownvote() {
        setUpvote(false)
        setDownvote(!downvoteState)
    }
    async function registerFavorite() {
        setFavorite(!favoriteState)
    }

    return (
        <div className="flex flex-row justify-between items-center w-full text-[#000000]">
            <div className="flex flex-row">
                {/* VOTING GROUP */}
                <div className="flex flex-row items-center">
                    {/* UPVOTE */}
                    <IconContext.Provider value={iconStyle} >
                        <button onClick={registerUpvote} className="hover:bg-[#000000]/15 rounded-full p-1">
                            {!upvoteState ? <BiUpvote /> : <BiSolidUpvote />}
                        </button>
                    </IconContext.Provider>
                    {/* STATS */}
                    <data className="mx-0.5">{voteStat}</data>
                    {/* DOWNVOTE */}
                    <IconContext.Provider value={iconStyle}>
                        <button onClick={registerDownvote} className="hover:bg-[#000000]/15 rounded-full p-1">
                            {!downvoteState ? <BiDownvote /> : <BiSolidDownvote />}
                        </button>
                    </IconContext.Provider>
                </div>
                {/* COMMENT BUTTON */}
                <button className="flex flex-row ml-6 items-center hover:bg-[#000000]/15 rounded-full py-1 px-2">
                    <IconContext.Provider value={iconStyle}>
                            <BiComment/>
                    </IconContext.Provider>
                    <data className="ml-1">{numberOfComments}</data>
                </button>
                {/* VIEWS STATS */}
                <div className="flex flex-row ml-6 items-center">
                    {/* <IconContext.Provider value={iconStyle}>
                        <BiBarChartAlt2/>
                    </IconContext.Provider> */}
                    <svg width="20px" height="20px" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
                        <path
                            d="M17.4341 24.6026V4.39722C17.4341 3.84493 16.9864 3.39722 16.4341 3.39722H11.3662C10.8139 3.39722 10.3662 3.84493 10.3662 4.39722V24.6026M17.4341 24.6026L17.4322 12.396C17.4321 11.8437 17.8799 11.3959 18.4322 11.3959H23.5C24.0523 11.3959 24.5 11.8436 24.5 12.3959V23.6026C24.5 24.1548 24.0523 24.6026 23.5 24.6026H17.4341ZM17.4341 24.6026H10.3662M10.3662 24.6026V18.6026C10.3662 18.0503 9.91845 17.6026 9.36616 17.6026H4.5C3.94772 17.6026 3.5 18.0503 3.5 18.6026V23.6026C3.5 24.1548 3.94771 24.6026 4.5 24.6026H10.3662Z"
                            stroke="#1E1E1E"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <data className="ml-1">{numberOfViews}</data>
                </div>
            </div>
            {/* BOOKMARK BUTTON */}
            <IconContext.Provider value={iconStyle} >
                <button onClick={registerFavorite} className="hover:bg-[#000000]/15 rounded-full p-1">
                    {!favoriteState ? <BiBookmark /> : <BiSolidBookmark />}
                </button>
            </IconContext.Provider> 
        </div>
    )
}