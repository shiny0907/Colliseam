import Image from "next/image";
import Link from "next/link";

import Logo from "../../../../../public/nexusbrand/newLogo.png";
import { FaFacebookF, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import SpecialButton from "./SpecialButton";

function Footer() {
  return (
    <>
      <footer id="contact" className="m-6 mb-0 rounded-[2rem] border border-white/10 bg-[#151515]">
        <div className="mx-auto flex w-[90vw] justify-between gap-32 py-10 xl:py-16">
          <div className="flex w-2/5 flex-col gap-8">
            <Image src={Logo} className="w-36 xl:w-40" alt="Nexus Logo in Footer" />
            <p className="text-sm font-normal text-white/75 lg:text-base xl:text-xl">
              Nexus is a platform that connects designers and developers to collaborate on innovative projects and grow together.
            </p>
            <Link href="/accounts/login">
              <SpecialButton>Contact Us</SpecialButton>
            </Link>
          </div>

          <div className="flex w-1/2 flex-1 justify-between">
            <div className="flex flex-col gap-4">
              <h1 className="text-sm font-semibold text-white lg:text-base 2xl:text-lg">Contact</h1>
              {["Sansevarino 95, Trento (TN)", "0123456789", "info@nexdev.org"].map((item, i) => (
                <button
                  key={i}
                  className="w-fit text-left text-[8px] font-normal text-white/50 transition-all ease-in-out hover:text-white/75 lg:text-xs 2xl:text-base"
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="text-sm font-semibold text-white lg:text-base 2xl:text-lg">Career</h1>
              {["Frontend Developer", "Backend Developer", "Fullstack Developer", "UI/UX Designer"].map((item, i) => (
                <button
                  key={i}
                  className="w-fit text-left text-[8px] font-normal text-white/50 transition-all ease-in-out hover:text-white/75 lg:text-xs 2xl:text-base"
                >
                  {" "}
                  {item}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="text-sm font-semibold text-white lg:text-base 2xl:text-lg">Legal</h1>
              {["Privacy Policy", "Terms of Service", "Terms of Use"].map((item, i) => (
                <Link
                  key={i}
                  href={`/legal`}
                  className="w-fit text-left text-[8px] font-normal text-white/50 transition-all ease-in-out hover:text-white/75 lg:text-xs 2xl:text-base"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full border-t border-white/10"></div>

        <div className="mx-auto flex w-[90vw] items-center justify-between py-2 xl:py-4">
          <h2 className="font-semibold text-white lg:text-[10px] xl:text-xs 2xl:text-sm">© 2024 Nexus. All Rights Reserved. </h2>
          <div className="flex gap-4 xl:gap-8">
            <div className="rounded-full border border-white/30 p-2 text-xs xl:p-3 xl:text-base">
              <FaFacebookF />
            </div>
            <div className="rounded-full border border-white/30 p-2 text-xs xl:p-3 xl:text-base">
              <FaLinkedinIn />
            </div>
            <div className="rounded-full border border-white/30 p-2 text-xs xl:p-3 xl:text-base">
              <FaTwitter />
            </div>
          </div>
        </div>
      </footer>
      <div className="h-6"></div>
    </>
  );
}

export default Footer;
