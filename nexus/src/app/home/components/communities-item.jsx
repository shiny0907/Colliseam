'use client'
import Image from "next/image"
import Link from "next/link"
import FilledStar from '../../../../public/icons/star_1x.webp'



import { AlbulaRegular, AlbulaPro } from "@/utils/fonts/font"

export default function CommunitiesItem({title, description, image, link, source, date}) {
    return (
        <div className="flex w-full h-full pr-1">
            <div className="w-full h-full flex flex-row space-x-8">
                <div className="flex rounded-full w-[2rem] h-[2rem] bg-[#D9D9D9] shrink-0 -mr-4">
                    {/* <Image src={image} alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" /> */}
                </div>
                <div className="flex items-center w-full">
                    <h1 className={`text-base`}>{title}</h1>
                    <Image src={FilledStar} width={20} height={'auto'} className="ml-auto"/>

                </div>
                
            </div>
        </div>
    )
}