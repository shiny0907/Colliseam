import Image from "next/image";
import Link from "next/link";
import Logo from "../../../../public/nexusbrand/newLogo.png";
import TransitionLink from "./TransitionLink";

const NavbarLanding = () => {
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[200]">
      <div className="w-screen h-[1px] bg-white opacity-5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>

      <nav className="w-[58vw] flex justify-between items-center p-3 pl-5 rounded-full shadow-2xl backdrop-blur-lg duration-300 bg-[#222]/55">
        <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
        <ul className="flex gap-8 text-lg">
          <a href="#">Features</a>
          <a href="#about">About</a>
          <a href="#contact">How it works</a>
        </ul>
        <TransitionLink href="/accounts/login" customClass="button bg-white text-black">
          Get Started
        </TransitionLink>
      </nav>
    </div>
  );
};

export default NavbarLanding;
