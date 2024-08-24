import { useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";

const SlideshowSec = () => {
  const slideShowContainerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: slideShowContainerRef, offset: ["start 80%", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], ["60%", "90%"]);

  return (
    <section className="min-h-screen">
      <motion.div
        ref={slideShowContainerRef}
        style={{ width: width }}
        className="relative mx-auto h-[85vh] w-[70%] overflow-hidden rounded-3xl bg-blackLight ease-out"
      >
        {/* <div className="h-full w-full bg-blackLight"></div> */}
      </motion.div>
    </section>
  );
};

export default SlideshowSec;
