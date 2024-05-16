'use client'
import Image from "next/image"
import Link from "next/link"

import { AlbulaRegular, AlbulaPro } from "@/utils/fonts/font"

export default function TrendItem({title, description, image, link, source, date}) {
    return (
        <div className="flex w-full h-1/3">
            <div className="w-full h-full flex flex-row items-center space-x-4">
                <div className="flex flex-col w-3/4">
                    <h1 className={`${AlbulaPro.className} text-lg`}>{title}</h1>
                    <p className={`${AlbulaRegular.className} font-extrabold text-xs`}>{description}<br/>Since - {date}</p>
                </div>
                <div className="flex rounded-2xl w-1/4 h-[4rem] bg-[#D9D9D9] shrink-0 ">
                    <Image src={image} alt="" width={100} height={'auto'} className="object-contain rounded-2xl border-none" />
                </div>
            </div>
        </div>
    )
}