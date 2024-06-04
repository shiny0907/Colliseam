'use client'
import type { headerData, footerData, bodyData } from "./types"
import PostHeader from "./PostHeader"
import PostFooter from "./PostFooter"
import PostBody from "./PostBody"

export default function CommunityPost({ headerData, footerData, bodyData }: { headerData: headerData, footerData: footerData, bodyData: bodyData }) {
    
    return (
        <div className="flex flex-col bg-white border-b border-[#000000] border-opacity-10 py-3 px-6 ">
            {/* header */}
            <div className="flex flex-row mb-3">
                <PostHeader {...headerData}/>
            </div>
            {/* body */}
            <div className="flex flex-col mb-2">
                <PostBody {...bodyData}/>
            </div>
            {/* footer */}
            <div className="flex flex-row">
                <PostFooter {...footerData}/>
            </div>
        </div>
    )
}