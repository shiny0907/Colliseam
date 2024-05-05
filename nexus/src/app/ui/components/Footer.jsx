import Link from "next/link";
import Image from 'next/image'
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogowebp.webp"
import {AlbulaPro} from '@/utils/fonts/font'



export default function Footer() {
    return(
        <div className={`${AlbulaPro.className} 
              h-[20rem] px-4 pr-12 w-full bg-[#E2E7EB] text-[#1E1E1E] grid grid-rows-3 grid-cols-5 gap-10 overflow-hidden`}>
            <div className="border-[#1E1E1E] border-2 border-x-0 border-t-0  w-svw h-[18rem] grid grid-rows-3 grid-cols-5 gap-10 overflow-hidden">
                <div className="mr-16 select-none col-span-5 grid  justify-items-center items-center">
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
                    <li className=""><Link href='/events'>Funding</Link></li>
                    <li className=""><Link href='/events'>Contact Us</Link></li>                
                  </ul>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-semibold ">Legal</h1>
                  <ul className=" text-sm font-medium">
                    <li className="">Privacy Policy</li>
                    <li className="">Terms of Service</li>
                  </ul>
                </div>

            </div>
        </div>
    )
}