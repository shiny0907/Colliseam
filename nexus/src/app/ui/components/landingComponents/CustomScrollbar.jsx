import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

const CustomScrollbar = () => {
  const { scrollYProgress } = useScroll();
  const [isScrolling, setIsScrolling] = useState(false);
  const [hideScrollbar, setHideScrollbar] = useState(false);

  // Transform the scroll progress to the top position of the thumb
  const thumbTop = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const thumbTranslate = useTransform(scrollYProgress, [0, 1], ["0%", "-100%"]);

  useEffect(() => {
    let hideTimeout;

    const handleScroll = () => {
      setIsScrolling(true);
      setHideScrollbar(false); // Show scrollbar immediately

      // Clear any existing timeout
      if (hideTimeout) {
        clearTimeout(hideTimeout);
      }

      // Set a timeout to hide the scrollbar after not scrolling foe certain amount of time
      hideTimeout = setTimeout(() => {
        setHideScrollbar(true);
      }, 200);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(hideTimeout);
    };
  }, []);

  return (
    <motion.div
      className="fixed right-3 top-1/2 z-[9999999] h-[30vh] w-1 -translate-y-1/2 rounded-lg bg-blackLight xl:w-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: hideScrollbar ? 0 : 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <motion.div
        className="absolute left-0 h-8 w-full rounded-lg bg-primary ease-out xl:h-12"
        style={{ top: thumbTop, translateY: thumbTranslate }}
      />
    </motion.div>
  );
};

export default CustomScrollbar;
