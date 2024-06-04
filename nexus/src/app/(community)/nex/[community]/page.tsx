import Post from "./components/post/Post"
import type { headerData, footerData, bodyData } from "./components/post/types"
import pfp from "./components/images/profilePicture.png"
import img1 from "./components/images/1img.png"
import img2 from "./components/images/2img.png"
import img3 from "./components/images/3img.png"
import img4 from "./components/images/4img.png"
import img5 from "./components/images/5img.png"

export default function CommunityPage() {
    const headerData1: headerData = {
        username: "Life",
        tags: ["Art", "AI", "No jobs"],
        time: "3 mins ago",
        profilePicture: pfp
    }
    const footerData1: footerData = {
        voteStat: "3.4k",
        initialUpvote: true,
        initialDownvote: false,
        initialFavorite: true,
        numberOfComments: "3.4k",
        numberOfViews: "31k"
    }
    const bodyData1: bodyData = {
        title: "Best AI works I have ever seen",
        content: "",
        images: [img2, img1, img3]
    }

    const headerData2: headerData = {
        username: "Life",
        tags: ["Question", "Tailwind"],
        time: "6 mins ago",
        profilePicture: pfp
    }
    const footerData2: footerData = {
        voteStat: "3.4k",
        initialUpvote: false,
        initialDownvote: true,
        initialFavorite: false,
        numberOfComments: "3.4k",
        numberOfViews: "31k"
    }
    const bodyData2: bodyData = {
        title: "Tailwind not working",
        content: "How to chnage the style of an element using tailwind? Is my computer broken I can't see shit",
        images: []
    }

    const headerData3: headerData = {
        username: "Life",
        tags: ["Rizz", "sigma", "Ohio"],
        time: "10 mins ago",
        profilePicture: pfp
    }
    const footerData3: footerData = {
        voteStat: "3.4k",
        initialUpvote: true,
        initialDownvote: false,
        initialFavorite: false,
        numberOfComments: "3.4k",
        numberOfViews: "31k"
    }
    const bodyData3: bodyData = {
        title: "How to rizz up this baddie",
        content: "",
        images: [img4]
    }

    const headerData4: headerData = {
        username: "Life",
        tags: ["Question", "React"],
        time: "1h ago",
        profilePicture: pfp
    }
    const footerData4: footerData = {
        voteStat: "3.4k",
        initialUpvote: false,
        initialDownvote: false,
        initialFavorite: false,
        numberOfComments: "3.4k",
        numberOfViews: "31k"
    }
    const bodyData4: bodyData = {
        title: "Component not showing up",
        content: "I've tried multiple things but it doesn't seem to be working, can you help me?",
        images: [img5]
    }
    return (
        <div className="grid grid-cols-12 grid-rows-12">
            {/* Header */}
            <div className="">

            </div>
            {/* Posts */}
            <div className="row-start-3 row-span-12 col-start-4 col-end-9 rounded-xl pt-2 bg-[#FFFF]">
                <Post headerData={headerData1} bodyData={bodyData1} footerData={footerData1}/>
                <Post headerData={headerData2} bodyData={bodyData2} footerData={footerData2} />
                <Post headerData={headerData3} bodyData={bodyData3} footerData={footerData3} />
                <Post headerData={headerData4} bodyData={bodyData4} footerData={footerData4} />
            </div>
            {/* Infobar */}
            <div className="bg-white col-start-10 col-end-12">

            </div>

        </div>
    )
}