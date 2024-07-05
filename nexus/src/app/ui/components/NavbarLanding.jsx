import Image from "next/image";
import Link from "next/link";
import Logo from "../../../../public/nexusbrand/newLogo.png";
import TransitionLink from "./TransitionLink";

const NavbarLanding = ({ isFullScreen }) => {
  return (
    <div
      style={isFullScreen ? { top: 0, transform: "translate(-50% ,-100%)" } : {}}
      className="fixed left-1/2 top-3 z-[200] -translate-x-1/2 duration-300"
    >
      <div className="absolute left-1/2 top-1/2 h-[1px] w-screen -translate-x-1/2 -translate-y-1/2 bg-white opacity-5"></div>

      <nav className="flex w-[58vw] items-center justify-between rounded-full bg-[#222]/55 p-3 pl-5 shadow-2xl backdrop-blur-lg duration-300">
        <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
        <ul className="flex gap-8 text-lg">
          <a href="#">Features</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact Us</a>
        </ul>
        <TransitionLink href="/accounts/login" customClass="button bg-white text-black">
          Get Started
        </TransitionLink>
      </nav>
    </div>
  );
};

export default NavbarLanding;
