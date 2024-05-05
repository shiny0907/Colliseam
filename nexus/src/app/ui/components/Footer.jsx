import Link from "next/link";
import Image from 'next/image'
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogowebp.webp"
import {AlbulaPro} from '@/utils/fonts/font'

import { IoMailOutline } from "react-icons/io5";
import { FaDiscord } from "react-icons/fa";
import { BiPointer } from "react-icons/bi";
import { FaGlobe } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa6";
import { TbCircleArrowUpRightFilled } from "react-icons/tb";

import Discord from '../../../../public/icons/discord.webp'
import Instagram from '../../../../public/icons/instagram.webp'
import Mail from '../../../../public/icons/email.webp'
import Internet from '../../../../public/icons/internet.webp'




export default function Footer() {
    return(
        <div className={`${AlbulaPro.className} 
              h-[21rem] px-4 pr-12 w-full bg-[#E2E7EB] text-[#1E1E1E] grid grid-rows-3 overflow-hidden`}>
            <div className="w-svw h-[25rem] grid grid-rows-4 grid-cols-5 gap-x-10 overflow-hidden">
                <div className="select-none row-span-1 col-span-5 grid justify-items-center items-center">
                  {/* <h1 className="text-xl font-bold text-blue-200">Nexus</h1> */}
                  <Image
                    src={NexusLogoWebp}
                    width={250}
                    height={200}
                    alt=''
                    className="select-none"
                    />
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-medium ">About</h1>
                  <p className="text-sm">
                    Lorem ipsum dolor sit amet consectetur. 
                    Mauris odio felis semper tellus aliquam amet odio viverra.
                  </p>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-medium ">Resources</h1>
                  <ul className=" text-sm font-medium">
                    <li className=""><Link href='/events'>Events</Link></li>
                    <li className=""><Link href='/testimonials'>Testimonials</Link></li>
                    <li className=""><Link href="/newsletter">Newsletter</Link></li>
                    <li className=""><Link href='/creator/become-a-creator'>Become a Creator</Link></li>
                  </ul>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold ">Partners</h1>
                  <ul className=" text-sm font-medium">
                    <li className=""><Link href='/funding'>Funding</Link></li>
                    <li className=""><Link href='/contact'>Contact Us</Link></li>                
                  </ul>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold ">Legal</h1>
                  <ul className=" text-sm font-medium">
                    <li className="">Privacy Policy</li>
                    <li className="">Terms of Service</li>
                  </ul>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold ">Contact Us</h1>
                  <form className="flex flex-col ">
                    <div className="flex space-y-2">
                      <input type="text" placeholder="Email" className="text-sm rounded-full w-3/4 h-3/5 bg-[#E2E7EB] border-2 border-[#1E1E1E] p-2"/>
                    </div>

                    <div className="flex ">
                      <textarea type="text" placeholder="Message" className="resize-none text-sm rounded-lg w-3/4 h-4/5 bg-[#E2E7EB] border-2 border-[#1E1E1E] p-2"/>
                      <TbCircleArrowUpRightFilled className="w-[2rem] h-[2rem] mt-6 transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer"/>
                    </div>
                  </form>
                </div>

                <div className="flex items-center justify-center space-x-4 w-full h-full">
                  <div className="bg-[#1E1E1E] flex items-center justify-center w-[2.5rem] h-[2.5rem] rounded-full">
                    <Image src={Discord} width={24} height={24} alt='' className="select-none" />
                  </div>
                  <div className="bg-[#1E1E1E] flex items-center justify-center w-[2.5rem] h-[2.5rem] rounded-full">
                    <Image src={Instagram} width={24} height={24} alt='' className="select-none" />
                  </div>
                  <div className="bg-[#1E1E1E] flex items-center justify-center w-[2.5rem] h-[2.5rem] rounded-full">
                    <Image src={Internet} width={24} height={24} alt='' className="select-none" />
                  </div>
                  <div className="bg-[#1E1E1E] flex items-center justify-center w-[2.5rem] h-[2.5rem] rounded-full">
                    <Image src={Mail} width={24} height={24} alt='' className="select-none" />
                  </div>
                </div>
                <div className="grid row-span-1 col-span-5 border-t-2 justify-items-start border-[#1E1E1E] p-2">
                    <p className="text-xs text-[#1E1E1E] text-center">© 2024 Nexus. All rights reserved.</p>
                </div>
            </div>
        </div>
    )
}