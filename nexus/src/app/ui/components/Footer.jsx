"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogo.svg";

import { FaArrowUp } from "react-icons/fa";
import { FaDiscord, FaInstagram } from "react-icons/fa";
import { BsGlobe } from "react-icons/bs";
import { IoMdMail } from "react-icons/io";

const dataObj = [
  {
    title: "Resources",
    links: [
      { linkName: "Events", url: "/contact" },
      { linkName: "Events", url: "/contact" },
      { linkName: "Events", url: "/contact" },
    ],
  },
  {
    title: "Partners",
    links: [
      { linkName: "Fundings", url: "/contact" },
      { linkName: "Fundings", url: "/contact" },
      { linkName: "Fundings", url: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { linkName: "Page", url: "/contact" },
      { linkName: "Page", url: "/contact" },
      { linkName: "Page", url: "/contact" },
    ],
  },
];

const socialIcons = [
  { component: <FaDiscord className="text-white select-none text-xl" />, key: "discord" },
  { component: <FaInstagram className="text-white select-none text-xl" />, key: "instagram" },
  { component: <BsGlobe className="text-white select-none text-xl" />, key: "globe" },
  { component: <IoMdMail className="text-white select-none text-xl" />, key: "mail" },
];

export default function Footer() {
  const [visible, setVisible] = useState(true);
  const pathname = usePathname();

  const restrictFooter = ["/home", "/accounts/login", "/accounts/signup", "/accounts/settings"];

  useEffect(() => {
    if (restrictFooter.includes(pathname)) {
      setVisible(false);
    } else {
      setVisible(true);
    }
  }, [pathname]);

  return (
    visible && (
      <footer className="bg-white text-black w-svw">
        <article className="flex justify-between w-[92%] mx-auto py-16">
          <div>
            <Image src={NexusLogoWebp} width={180} className="select-none" />
            <p className="font-bold text-base opacity-75 mt-4">
              Nexus - Learn. Create. Explore. <br />A platform for all developers to learn,
              <br /> create and explore new technologies.
            </p>
          </div>

          <div className="flex gap-24">
            {dataObj.map((section, index) => (
              <div key={index}>
                <h1 className="text-lg font-bold mb-2">{section.title}</h1>
                <ul>
                  {section.links.map((link, linkIndex) => (
                    <li className="text-base font-semibold mt-1 opacity-75" key={linkIndex}>
                      <Link href={link.url}>{link.linkName}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>

        <hr className="border-[#1e1e1e50]" />

        <article className="flex items-center justify-between w-[92%] mx-auto py-4">
          <p className="font-bold text-sm">All Rights Reserved &copy;, 2024</p>
          <button className="flex items-center font-bold gap-2 border-[1px] border-[#1e1e1e50] py-2 px-4 rounded-3xl">
            <FaArrowUp /> Back To Top
          </button>
          <div className="flex gap-4">
            {socialIcons.map((icon) => (
              <div key={icon.key} className="cursor-pointer flex items-center justify-center bg-black p-3 rounded-full">
                {icon.component}
              </div>
            ))}
          </div>
        </article>
      </footer>
    )
  );
}
