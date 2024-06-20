"use client";

import React, { useState, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Logo from "../../../../public/nexusbrand/newLogo.png";

const NavbarLanding = () => {
  const controls = useAnimation();
  const [lastScrollY, setLastScrollY] = useState(0);
  const [scrollingUp, setScrollingUp] = useState(false);

  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > lastScrollY) {
      setScrollingUp(false);
    } else {
      setScrollingUp(true);
    }
    setLastScrollY(currentScrollY);
  };

  useEffect(() => {
    if (scrollingUp) {
      controls.start({ top: "1rem", x: "-50%", translateY: "0%" });
    } else {
      controls.start({ top: "0", x: "-50%", translateY: "-100%" });
    }
  }, [scrollingUp, controls]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  return (
    <motion.div
      className="fixed top-3 left-1/2 z-[999999]"
      initial={{ top: "1rem", x: "-50%", translateY: "0%" }}
      animate={controls}
      transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
    >
      <nav className="w-[58vw] flex justify-between items-center p-3 pl-5 rounded-full shadow-2xl backdrop-blur-lg duration-300 bg-[#222]/55">
        <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
        <ul className="flex gap-8 text-lg">
          <a href="#">Features</a>
          <a href="#about">About</a>
          <a href="#contact">How it works</a>
        </ul>
        <Link href="/accounts/login" className="button bg-white text-black">
          Get Started
        </Link>
      </nav>
    </motion.div>
  );
};

export default NavbarLanding;
