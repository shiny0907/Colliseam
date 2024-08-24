import Image from "next/image";

import Logo from "../../../../../public/nexusbrand/newLogo.png";
import FacebookIcon from "../../../../../public/images/FacebookIcon.png";
import TwitterIcon from "../../../../../public/images/TwitterIcon.png";
import LinkedInIcon from "../../../../../public/images/LinkedInIcon.png";
import Link from "next/link";

function Footer() {
  return (
    <>
      <footer className="m-6 mb-0 rounded-[2rem] bg-[#151515]">
        <div className="mx-auto flex w-[90vw] justify-between py-16">
          <div className="flex w-2/5 flex-col gap-8">
            <Image src={Logo} className="w-40" alt="Nexus Logo in Footer" />
            <p className="text-xl font-normal text-white/70">
              Nexus is a platform that connects designers and developers to collaborate on innovative projects and grow together.
            </p>
            <Link href="/accounts/login" className="button w-fit bg-white text-black">
              Contact Us
            </Link>
          </div>

          <div className="flex w-1/2 justify-end gap-32">
            <div className="flex flex-col gap-4">
              <h1 className="text-lg font-semibold text-white">Career</h1>
              {["Frontend", "Backend", "Fullstack", "Designer"].map((item, i) => (
                <button key={i} className="w-fit text-base font-normal text-white/40 transition-all ease-in-out hover:text-white">
                  {item}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="text-lg font-semibold text-white">Contact</h1>
              {["Via Sansevarino 95, Trento (TN)", "t. 0123456789", "e. info@nexus.com"].map((item, i) => (
                <button key={i} className="w-fit text-base font-normal text-white/40 transition-all ease-in-out hover:text-white">
                  {item}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="text-lg font-semibold text-white">Legal</h1>
              {["Privacy Policy", "Terms of Service", "Terms of Use"].map((item, i) => (
                <button key={i} className="w-fit text-base font-normal text-white/40 transition-all ease-in-out hover:text-white">
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full border-t border-white/20 py-4"></div>

        <div className="mx-auto flex w-[90vw] items-center justify-between pb-4">
          <h2 className="text-sm font-semibold text-white">© 2024 Nexus. All Rights Reserved. </h2>
          <div className="flex gap-8">
            <div className="rounded-full border border-white/30 p-3">
              <Image src={TwitterIcon} className="size-5" alt="socialIcon" />
            </div>
            <div className="rounded-full border border-white/30 p-3">
              <Image src={LinkedInIcon} className="size-5" alt="socialIcon" />
            </div>
            <div className="rounded-full border border-white/30 p-3">
              <Image src={FacebookIcon} className="size-5" alt="socialIcon" />
            </div>
          </div>
        </div>
      </footer>
      <div className="h-6"></div>
    </>
  );
}

export default Footer;
