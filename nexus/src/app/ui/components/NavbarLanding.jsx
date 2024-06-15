import Image from "next/image";
import Link from "next/link";

import Logo from "../../../../public/nexusbrand/newLogo.png";

const NavbarLanding = () => {
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[999999]">
      {/* Grid Line */}
      <div className={"w-screen h-[1px] bg-white opacity-5 absolute top-1/2 left-1/2 -translate-x-1/2 -z-10"}></div>

      <nav className="font-semibold bg-blackLight w-[58vw] flex justify-between items-center p-3 rounded-full shadow-md">
        <Image className="h-[35px] w-auto" src={Logo} alt="logo" />
        <ul className="flex gap-6">
          <a href="#">Features</a>
          <a href="#about">About</a>
          <a href="#contact">How it works</a>
        </ul>
        <Link href="/accounts/login" className="button bg-white text-black">
          Get Started
        </Link>
      </nav>
    </div>
  );
};

export default NavbarLanding;
