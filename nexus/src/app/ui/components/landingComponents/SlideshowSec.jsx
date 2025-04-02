"use client";

import { useRef } from "react";

import Image from "next/image";
import ApplicationPic from "../../../../../public/images/featuredAppPic.png";

import { motion, useScroll, useTransform } from "framer-motion";

const SlideshowSec = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const translateY = useTransform(scrollYProgress, [0, 1], [-40, 40]);

  return (
    <section ref={ref} className="Featured-Gradient mx-10 flex h-[90vh] items-center justify-center rounded-3xl">
      <motion.div style={{ y: translateY }} className="flex items-center justify-center">
        <Image className="h-[65vh] w-auto" src={ApplicationPic} alt="application featured picture" />
      </motion.div>
    </section>
  );
};

export default SlideshowSec;
