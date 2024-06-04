'use client'
import Image from "next/image";
import type { StaticImport } from "next/dist/shared/lib/get-img-props";
import { MdPhotoLibrary } from "react-icons/md"; 
import { IconContext } from "react-icons";

export default function MiniThumbnail({image, length}:{image: string | StaticImport, length:number}) {
    const iconStyle = {
        className:"text-lg"
    }
    return (
        <div className="relative">
            <Image
                src={image}
                alt="..."
                style={{
                    width: '100%',
                    height: '100%',
                }}
                className="rounded-xl"
            /> 
            {length > 1 && 
                <div className="py-1 px-2 bg-[#000000]/80 rounded-xl flex flex-row absolute bottom-1 right-1 text-white">
                    <p className="mr-1 text-sm">{length}</p>
                    <IconContext.Provider value={iconStyle}>
                        <MdPhotoLibrary/>
                    </IconContext.Provider>
                </div>
            }
        </div>
    )
}