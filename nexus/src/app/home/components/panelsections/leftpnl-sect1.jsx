'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useVisibility } from '@/app/home/statemanagement/VisibilityContext'
import Home from '../../../../../public/icons/home/home.webp'
import Globe from '../../../../../public/icons/home/globe.webp'
import Box from '../../../../../public/icons/home/box.webp'
import Inbox from '../../../../../public/icons/home/inbox.webp'
import Bell from '../../../../../public/icons/home/bell.webp'

export default function LeftPnlSect1() {
    const { isVisible, toggleVisibility } = useVisibility();

   

    return (
        <div className={`flex flex-col justify-start items-start mt-6 space-y-4 `}>
            <div className='w-full text-base font-medium self-start space-y-2'>
                <div className="flex space-x-2 h-max items-center ml-2 text-lg">
                    <Image src={Home} width={30} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="" className='font-bold '>Home</Link>
                </div>
                <div className="flex space-x-2 h-max items-center ml-2 text-lg">
                    <Image src={Globe} width={30} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="">Explore</Link>
                </div>
                <div className="flex space-x-2 h-max items-center ml-2 text-lg">
                    <Image src={Box} width={30} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="">Work</Link>
                </div>
                <div className="flex space-x-2 h-max items-center ml-2 text-lg">
                    <Image src={Inbox} width={30} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="">Messages</Link>
                </div>
                <div className="flex space-x-2 h-max items-center ml-2 text-lg">
                    <Image src={Bell} width={30} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="">Notifications</Link>
                </div>
                <div className="w-full flex "><button onClick={ () => toggleVisibility(!isVisible) } className="bg-[#1736A6] w-5/6 text-white rounded-full p-2">Create Post</button></div>
            </div>
        </div>
    )
}
