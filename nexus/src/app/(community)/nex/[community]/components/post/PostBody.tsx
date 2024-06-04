'use client'
import type { bodyData } from "./types"
import Carousel from "./Carousel"
import MiniThumbnail from "./MiniThumbnail"
import Image from "next/image"

export default function PostBody({title, content, images}:bodyData) {
    
    const numberOfImages = images.length
    const firstImage = images[0]

    const miniThumbnailData = {
        image:firstImage,
        length:numberOfImages
    }

    // need to make content have maxwidth + read more link
    if (content && numberOfImages) {
        return (
            <div className="grid grid-cols-4">
                <div className="col-start-1 col-end-4 mr-4">
                    <h2 className="font-bold text-[#000000]">{title}</h2>
                    <p className="mt-1.5 text-[#000000]">{content}</p>    
                </div>
                <div className="col-start-4 col-end-5">
                    <MiniThumbnail {...miniThumbnailData}/>
                </div>
            </div>  
        )
    }
    // has only a content 
    if (content && !numberOfImages) {
        return (
            <div>
                <h2 className="font-bold text-[#000000]">{title}</h2>
                <p className="mt-1.5 text-[#000000]">{content}</p>
            </div>
        )
    }
    // only picture(s)
    if (!content && numberOfImages) {
        return (
            <div className="flex flex-col">
                <h2 className="font-bold text-[#000000]">{title}</h2>
                {numberOfImages === 1 ? 
                        <Image
                            src={firstImage}
                            alt="..."
                            style= {{
                                width:'100%',
                                height:'100%',
                            }}
                            className="rounded-2xl mt-2"
                        /> : <Carousel images={images}/> 
                }
            </div>
        )
    }
    return <p>Error...</p>
}
    
