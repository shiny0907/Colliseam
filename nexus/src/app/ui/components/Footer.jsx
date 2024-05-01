import Link from "next/link";
import Image from 'next/image'
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogowebp.webp"


export default function Footer() {
    return(
        <div className="h-[16rem] w-full bg-[#396BB7] grid grid-cols-3 grid-rows-2 md:flex flex-row space-x-6 p-8">
            <div className="mr-16 select-none">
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
              <h1 className="text-lg font-medium text-blue-200">Resources</h1>
              <ul className="text-blue-200 text-sm font-medium">
                <li className=""><Link href='/events'>Events</Link></li>
                <li className=""><Link href='/creator/become-a-creator'>Become a Creator</Link></li>
                <li className=""><Link href='/testimonials'>Testimonials</Link></li>

              </ul>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-blue-200">Partners</h1>
              <ul className="text-blue-200 text-sm font-medium">
                <li className=""><Link href='/events'>Funding</Link></li>
                <li className=""><Link href='/events'>Contact Us</Link></li>                
              </ul>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-blue-200">Support</h1>
              <ul className="text-blue-200 text-sm font-medium">
                <li className=""><Link href='/contact'>Contact Us</Link></li>
              </ul>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-blue-200">Legal</h1>
              <ul className="text-blue-200 text-sm font-medium">
                <li className="">Privacy Policy</li>
                <li className="">Terms of Service</li>
              </ul>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-blue-200">Join our Newsletter</h1>
              <ul className="text-blue-200 text-sm font-medium">
                <li className=""><Link href="/newsletter">Newsletter</Link></li>
              </ul>
            </div>
        </div>
    )
}