import Link from "next/link";
import { BiArrowBack } from "react-icons/bi";

const HeroText = () => {
  return (
    <header className="relative flex min-h-[90vh] items-center justify-center">
      <div className="relative mt-24 flex w-[60%] flex-col items-center text-center">
        <h1 className="font-fira whitespace-nowrap text-6xl font-extrabold leading-tight 2xl:text-7xl 3xl:text-8xl">
          A Place Where<span className="gra-blueToCyan"> Developers</span>
          <br /> and <span className="gra-blueToCyan">Designers</span> Unite
        </h1>
        <p className="my-10 text-2xl font-semibold text-white/75 xl:text-3xl">
          Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
        </p>
        <Link href="/accounts/login" className="button flex items-center gap-4 bg-white text-xl font-semibold text-black">
          Get Started <BiArrowBack className="size-4 rotate-180 stroke-1" />
        </Link>
      </div>
    </header>
  );
};

export default HeroText;
