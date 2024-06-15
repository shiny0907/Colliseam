import Image from "next/image";
import Link from "next/link";

import Logo from "../../../../public/nexusbrand/newLogo.png";

const NavbarLanding = () => {
  return (
    <nav className="fixed top-3 left-1/2 -translate-x-1/2 bg-blackLight w-[58vw] flex justify-between items-center p-3 rounded-full">
      <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
      <ul className="flex gap-6">
        <a href="#">Features</a>
        <a href="#about">About</a>
        <a href="#contact">How it works</a>
      </ul>
      <Link href="/accounts/login" className="py-3 px-5 bg-white rounded-full text-black font-futura">
        Get Started
      </Link>
    </nav>
  );
};

export default NavbarLanding;
