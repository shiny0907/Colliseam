'use client'
import Image from "next/image"
import Link from "next/link"
import ForYou from '../../../../public/icons/plus_math_1x.webp'

export default function ForYouItem({title, description, image, link, source, date}) {
    return (
        <div className="flex w-full h-full pr-1">
            <div className="w-full h-full flex flex-row space-x-8">
                <div className="flex rounded-full w-[2rem] h-[2rem] bg-[#D9D9D9] shrink-0 -mr-4">
                    {/* <Image src={image} alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" /> */}
                </div>
                <div className="flex items-center w-full">
                    <h1 className={`text-base`}>{title}</h1>
                    <Image src={ForYou} width={20} height={'auto'} className="ml-auto transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"/>
                </div>
                
            </div>
        </div>
    )
}