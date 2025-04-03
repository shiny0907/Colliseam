import Link from "next/link";
import { ScreenFitText } from "./ScreenFitText";
import { useState } from "react";

import { FiArrowUpRight } from "react-icons/fi";
import { FaLinkedinIn, FaFacebookF, FaTwitter } from "react-icons/fa";

const Footer = () => {
  const [email, setEmail] = useState("");

  const sections = [
    {
      title: "Contact",
      items: ["Sansevarino 95, Trento (TN)", "0123456789", "colliseam@colliseam.com"],
      isLink: false,
    },
    {
      title: "Career",
      items: ["Frontend Developer", "Backend Developer", "Fullstack Developer", "UI/UX Designer"],
      isLink: false,
    },
    {
      title: "Legal",
      items: ["Privacy Policy", "Terms of Service", "Terms of Use"],
      isLink: true,
    },
  ];

  const socialLinks = [
    { icon: <FaLinkedinIn />, link: "#" },
    { icon: <FaFacebookF />, link: "#" },
    { icon: <FaTwitter />, link: "#" },
  ];

  return (
    <footer className="border-t border-white/15 bg-[#151515] px-10 pt-10">
      <main className="flex justify-between">
        <div>
          <h1 className="font-mont text-[3.2vw] font-semibold">Never miss what’s next</h1>
          <div className="relative mt-6 flex w-full max-w-xs items-center border-b border-white/15 md:max-w-sm lg:mt-8 lg:max-w-md">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full bg-transparent px-3 py-1 text-sm text-white/75 outline-none placeholder:font-medium placeholder:text-white/50 focus:border-white/15 lg:text-base xl:text-lg 2xl:text-xl"
              placeholder="Your Email"
            />
            <FiArrowUpRight className="ml-1 text-xl text-white opacity-50 md:ml-2 lg:text-3xl xl:text-4xl 2xl:text-5xl" />
          </div>
          <div className="mt-6 flex gap-3 md:gap-4 lg:mt-8">
            {socialLinks.map((social, index) => (
              <Link
                key={index}
                href={social.link}
                className="flex size-6 items-center justify-center rounded-full border border-white/15 text-white/50 transition hover:text-white/75 lg:size-8 xl:size-10 2xl:size-12"
              >
                {social.icon}
              </Link>
            ))}
          </div>
        </div>

        {
          <div className="mt-4 flex w-2/5 justify-between">
            {sections.map((section, index) => (
              <div key={index} className="flex flex-col gap-2">
                <h1 className="text-sm font-semibold text-white lg:text-base 2xl:text-lg 3xl:text-2xl 4xl:text-3xl">{section.title}</h1>
                {section.items.map((item, i) =>
                  section.isLink ? (
                    <Link
                      key={i}
                      href={`/${item.toLowerCase().replace(/\s+/g, "")}`}
                      className="w-fit text-left text-[8px] font-normal text-white/50 transition-all ease-in-out hover:text-white/75 lg:text-xs 2xl:text-base 3xl:text-xl 4xl:text-2xl"
                    >
                      {item}
                    </Link>
                  ) : (
                    <button
                      key={i}
                      className="w-fit text-left text-[8px] font-normal text-white/50 transition-all ease-in-out hover:text-white/75 lg:text-xs 2xl:text-base 3xl:text-xl 4xl:text-2xl"
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
            ))}
          </div>
        }
      </main>

      <ScreenFitText />
    </footer>
  );
};

export default Footer;
