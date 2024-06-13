'use client'
import type { StaticImport } from "next/dist/shared/lib/get-img-props";
import { useState } from "react"
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { IconContext } from "react-icons";

export default function Carousel({ images }: { images: string[]}) {
    
    const carretStyleLeft = {
        className:"text-xl text-white"
    }

    let [imageIndex, changeIndex] = useState(1)

    // This function is responsible of changing the index of the displayed image
    // move can either be -1 or + 1 
    function carretClicked(move:number) {
        console.log(imageIndex)
        if ((imageIndex + move > 0) && (imageIndex +move <= images.length)) {
            changeIndex(imageIndex + move)
        } 
    }
    
    

    return (
        <div className="w-full h-full relative pt-2">
            <div className="flex flex-row w-full max-h-96 overflow-hidden rounded-2xl bg-[#000000] items-center">
                {images.map((image,i) => {
                    return (
                        <img
                            key={i}
                            src={image}
                            alt="..."
                            width="100%"
                            style= {{
                                objectFit:"contain",
                                flexShrink:"0",
                                flexGrow:"0",
                                translate:`${-100*(imageIndex-1)}%`,
                                transition:"translate 300ms ease-in-out",
                            }}
                        />       
                    )
                })}
            </div>
            <button className="absolute top-[50%] left-2 bg-[#000000]/50 hover:bg-[#000000]/75 rounded-full p-1" onClick={()=>carretClicked(-1)}>
                <IconContext.Provider value={carretStyleLeft}>   
                    <PiCaretLeftBold/>     
                </IconContext.Provider>
            </button>
            <button className="absolute top-[50%] right-2 bg-[#000000]/50 hover:bg-[#000000]/75 rounded-full p-1" onClick={()=>carretClicked(+1)}>
                <IconContext.Provider value={carretStyleLeft}>
                    <PiCaretRightBold />
                </IconContext.Provider>
            </button>
            <p className="absolute bottom-2 right-2 bg-[#000000]/50 hover:bg-[#000000]/75 text-white text-sm rounded-xl py-1 px-2">
                {imageIndex}/{images.length}
            </p>
            
        </div>
    )
}