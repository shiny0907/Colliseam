import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import Image from "next/image";
import Logo from "../../../../../public/nexusbrand/newLogo.png";
import Link from "next/link";
import { useState } from "react";

const NavbarLanding = () => {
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
        visible: { y: 0, top: 12, x: "-50%" },
        hidden: { y: "-100%", top: 0, x: "-50%" },
      }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.3, ease: "linear" }}
      className={`fixed left-1/2 top-3 z-[200] -translate-x-1/2 duration-300`}
    >
      <nav className="flex w-[58vw] items-center justify-between rounded-full bg-[#222]/50 p-3 pl-5 shadow-2xl backdrop-blur-lg duration-300">
        <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
        <ul className="flex gap-8 text-lg">
          <a href="#">Home</a>
          <a href="#">Features</a>
          <a href="#">Testimonial</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
        </ul>
        <Link href="/accounts/signup" className="button bg-white text-black">
          Register
        </Link>
      </nav>
    </motion.div>
  );
};

export default NavbarLanding;
