import { useRef, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import Image from "next/image";

import Test1 from "../../../../../public/images/tailwindcssprojectbanner.jpg";
import Test2 from "../../../../../public/images/default-jobs.jpg";
import Test3 from "../../../../../public/images/tailwindcssprojectbanner.jpg";
import Test4 from "../../../../../public/images/default-jobs.jpg";
import Test5 from "../../../../../public/images/tailwindcssprojectbanner.jpg";
import Test6 from "../../../../../public/images/default-jobs.jpg";
import { FaAd } from "react-icons/fa";

const SlideshowSec = () => {
  const slideShowContainerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: slideShowContainerRef, offset: ["start 80%", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], ["60%", "90%"]);

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  return (
    <section className="min-h-screen">
      <motion.div
        ref={slideShowContainerRef}
        style={{ width: width }}
        className="relative mx-auto h-[85vh] w-[70%] overflow-hidden rounded-3xl bg-blackLight ease-out"
      >
        <Image src={Test6} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
        <Image src={Test5} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
        <Image src={Test4} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
        <Image src={Test3} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
        <Image src={Test2} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
        <Image src={Test1} className="absolute left-0 top-0 h-full w-full object-cover object-center" alt="SlideshowPic" />
      </motion.div>
      <div className="mt-6 flex items-center justify-center gap-6 text-white">
        <button className="button flex items-center gap-2 bg-blackLight">
          <FaAd /> Explore
        </button>
        <button className="button flex items-center gap-2 bg-blackLight">
          <FaAd /> Explore
        </button>
        <button className="button flex items-center gap-2 bg-blackLight">
          <FaAd /> Explore
        </button>
        <button className="button flex items-center gap-2 bg-blackLight">
          <FaAd /> Explore
        </button>
        <button className="button flex items-center gap-2 bg-blackLight">
          <FaAd /> Explore
        </button>
      </div>
    </section>
  );
};

export default SlideshowSec;
