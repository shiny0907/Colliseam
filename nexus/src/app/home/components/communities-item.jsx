'use client'
import Image from "next/image"
import Link from "next/link"
import FilledStar from '../../../../public/icons/star_1x.webp'



import { AlbulaRegular, AlbulaPro } from "@/utils/fonts/font"

export default function CommunitiesItem({title, description, image, link, source, date}) {
    return (
        <div className="flex w-full h-1/3">
            <div className="w-full h-full flex flex-row justify-center items-center space-x-8">
                <div className="flex rounded-full w-[2rem] h-[2rem] bg-[#D9D9D9] shrink-0 -mr-4">
                    {/* <Image src={image} alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" /> */}
                </div>
                <div className="flex flex-col">
                    <h1 className={`${AlbulaPro.className} text-lg`}>{title}</h1>
                    {/* <p className={`${AlbulaRegular.className} font-extrabold text-xs`}> {description}<br/>Posted - {date}</p> */}
                </div>
                <div>
                    <Image src={FilledStar} width={20} height={'auto'}/>
                </div>
                
            </div>
        </div>
    )
}