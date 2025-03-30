"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import ColliseamLogo from "public/brand/c_logo-withtextnbk.svg";
import SpecialButton from "./SpecialButton";

import { useLenis } from "@studio-freight/react-lenis";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";

const NavbarLanding = () => {
  const lenis = useLenis();

  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    let prevVal = scrollY.getPrevious();
    if (latest > prevVal && latest > 150) {
      setHidden(true);
    } else setHidden(false);
  });

  return (
    <motion.div
      variants={{
        visible: { y: 0 },
        hidden: { y: 0, top: 0 },
        // hidden: { y: "-100%", top: 0 },
      }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.3 }}
      className={`fixed left-0 z-[200] w-full`}
    >
      <nav className="flex w-full items-center justify-between rounded-full px-10 py-3 duration-300">
        <Image className="h-[35px] w-auto 2xl:h-[50px] 3xl:h-20" src={ColliseamLogo} alt="Colliseam Logo" />
        <ul className="flex gap-8 text-sm xl:text-lg 2xl:text-xl 3xl:text-2xl">
          {["Home", "Features", "Testimonial", "About Us", "Contact"].map((link) => (
            <li
              key={link}
              className="cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                lenis.scrollTo("#" + link.replace(/\s+/g, "").toLowerCase());
              }}
            >
              {link}
            </li>
          ))}
        </ul>
        <Link href="/signup">
          <SpecialButton bgColor="bg-white" textColor="text-black" coverBgColor="bg-primary" coverTextColor="text-white">
            Register
          </SpecialButton>
        </Link>
      </nav>
    </motion.div>
  );
};

export default NavbarLanding;
