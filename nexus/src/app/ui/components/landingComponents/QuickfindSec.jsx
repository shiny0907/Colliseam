"use client";

import { useRef } from "react";

import Image from "next/image";
import QuickFindPic from "../../../../../public/images/quickfindpic.png";

import { motion, useScroll, useTransform } from "framer-motion";

const QuickfindSec = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const translateY = useTransform(scrollYProgress, [0, 1], [-40, 20]);

  return (
    <section id="quickfind" ref={ref} className="mx-10 flex h-[90vh] justify-between">
      <article className="flex w-2/5 flex-col justify-between">
        <div>
          <h1 className="font-mont text-[3.4vw] font-semibold">Quick Find</h1>
          <p className="mt-2 text-2xl text-white/75">QuickFind is your hub for finding and creating projects.</p>
        </div>

        <p className="text-2xl text-white/75">
          Instantly integrate with GitHub to gather all your repositories and turn them into projects. Want to start fresh? Use the Create Project
          feature to launch a new project directly on Colliseam.
        </p>
      </article>

      <article className="Featured-Gradient flex h-full w-2/5 items-center justify-center rounded-3xl">
        <motion.div className="h-[80%]" style={{ y: translateY }}>
          <Image src={QuickFindPic} className="h-full w-auto" alt="featured mobile view picture" />
        </motion.div>
      </article>
    </section>
  );
};

export default QuickfindSec;
