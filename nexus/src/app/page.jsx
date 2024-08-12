"use client";

// CSS FILES
import '@/app/ui/Anims.css';

// Next/React
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

// Components/Functions
import NavbarLanding from "./ui/components/landingComponents/NavbarLanding";
import FloatingShapes from "./ui/components/landingComponents/FloatingShapes";

import SmoothScroll from "@/app/ui/components/landingComponents/SmoothScroll";
import { animatePageIn } from "@/utils/animations";
import { FillingText } from "@/utils/gsapanim.js";

// Images/Icons
import NexusLogoIcon from "../../public/nexusbrand/logoIconTransparentBg.svg";
import lineIcon1 from "../../public/icons/landing-idea.png";
import lineIcon2 from "../../public/icons/landing-people.png";
import lineFirstSection from "../../public/images/lineFirstSection.svg";
import lineStopFirstSection from "../../public/images/lineStopFirstSection.svg";
import { BsPlusLg } from "react-icons/bs";
import { FaPlay } from "react-icons/fa";
import { FiArrowRight, FiMail, FiMapPin } from "react-icons/fi";
import { SiGithub, SiTiktok, SiTwitter, SiYoutube } from "react-icons/si";

// Animations/Libraries
import { twMerge } from "tailwind-merge";
import { useLenis } from "@studio-freight/react-lenis";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";

export default function Home() {
  const lenis = useLenis();
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      animatePageIn();
    }, 100);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      FillingText();
    }, 0);
  }, []);


  const videoContainerRef = useRef(null);

  const fullscreenAndPlay = () => {
    if (isFullScreen) return;
    setIsFullScreen(true);
    videoContainerRef.current.classList.add("fullscreen");
    videoContainerRef.current.currentTime = 0;

    setTimeout(() => {
      lenis.scrollTo("#video", {
        lock: true,
        onComplete: () => lenis.stop(),
      });
    }, 200);
  };

  const turnOffFullscreen = () => {
    if (!isFullScreen) return;
    setIsFullScreen(false);
    videoContainerRef.current.classList.remove("fullscreen");
    setTimeout(() => {
      lenis.start();
    }, 300);
  };

  const scrollToVideo = () => {
    lenis.scrollTo("#video", {
      duration: 0.5,
      easing: function easeInCubic(t) {
        return t * t * t;
      },
      lock: true,
      offset: -120,
      onComplete: fullscreenAndPlay,
    });
  };

  const heroContentRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: videoContainerRef, offset: ["start 80%", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], ["40%", "90%"]);
  const translateY = useTransform(scrollYProgress, [0, 1], ["-0%", "-90%"]);

  useMotionValueEvent(scrollYProgress, "change", () => {
    heroContentRef.current.style.transform = `translateY(${translateY.current})`;
  });

  return (
    <SmoothScroll>

      <div className='SectionOneFillText'>

      <h1 class="FillHeading"> welcome to the home </h1>

      </div>
      <div id="transitionCover" className="fixed left-0 top-0 z-[400] flex h-screen w-full items-center justify-center bg-black">
        <Image className="w-36 rounded-full" src={NexusLogoIcon} alt="logo" />
      </div>

      <main className="font-futura relative bg-bodybg pb-[100rem] text-white">
        <div className="absolute left-0 top-0 z-[300] h-screen w-full border border-red-500">
          <Canvas camera={{ position: [0, 0, 2.5], fov: 35 }}>
            <FloatingShapes />
          </Canvas>
        </div>

        <NavbarLanding isFullScreen={isFullScreen} />

        <header className="relative flex min-h-[86vh] items-center justify-center">
          {/* Grid Lines */}
          {["left-16", "right-16", "-bottom-12 left-0 w-full h-[1px] top-auto"].map((customClass) => (
            <div key={customClass} className={`absolute top-0 h-[110vh] w-[1px] bg-white opacity-5 ${customClass}`}></div>
          ))}

          <div ref={heroContentRef} className="relative mt-24 flex w-[60%] flex-col items-center text-center">
            {/* Stars */}
            {["-top-3 -left-3", "-top-3 -right-3", "bottom-0 -right-3", "bottom-0 -left-3"].map((customClass) => (
              <BsPlusLg key={customClass} className={`absolute scale-y-125 opacity-20 ${customClass}`} />
            ))}

            <h1 className="font-fira whitespace-nowrap text-6xl font-extrabold leading-tight 2xl:text-7xl 3xl:text-8xl">
              A Place Where<span className="gra-blueToCyan"> Developers</span>
              <br /> and <span className="gra-blueToCyan">Designers</span> Unite
            </h1>
            <p className="my-10 text-2xl font-semibold text-white/75 xl:text-3xl">
              Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
            </p>
            <div className="flex justify-center gap-4 font-semibold">
              <Link href="/accounts/login" className="button bg-white text-black">
                Sign In
              </Link>
              <button onClick={scrollToVideo} className="button gap-2 bg-blackLight">
                <FaPlay />
                Play Reel
              </button>
            </div>
          </div>
        </header>

        <section id="video" className="min-h-screen">
          <motion.div
            onClick={turnOffFullscreen}
            ref={videoContainerRef}
            style={{ width: width }}
            className="relative mx-auto h-[80vh] w-[50%] overflow-hidden rounded-3xl bg-blackLight"
          >
            <h1
              onClick={fullscreenAndPlay}
              style={isFullScreen ? { opacity: 0, pointerEvents: "none" } : { opacity: 1, pointerEvents: "all" }}
              className="font-fira absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-6 text-7xl font-extrabold duration-500"
            >
              PLAY <FaPlay className="h-16 w-32 rounded-full bg-white py-5 text-black" /> REEL
            </h1>

            {/* Controls */}
            <div
              className="absolute inset-0 cursor-pointer duration-500"
              style={isFullScreen ? { opacity: 1, pointerEvents: "all" } : { opacity: 0, pointerEvents: "none" }}
            >
              <h1>For now Click On video to stop/close fullscreen</h1>
              <h2>CONTROLS HERE</h2>
            </div>

            <video src="/exampleVid.mp4" className="h-full w-full object-cover" autoPlay muted loop preload="none">
              Your browser does not support the video tag.
            </video>
          </motion.div>
        </section>

        <section className="relative mx-16 mt-24">
          <div className="relative mb-12">
            {/* Line Icon */}
            <span className="absolute top-1/2 w-fit -translate-x-1/2 -translate-y-1/2 rounded-xl bg-primary p-2">
              <Image src={lineIcon1} alt="line Icon" className="size-8" />
            </span>
            <h1 className="font-fira ml-10 text-4xl">Discover Collaborative Projects</h1>
          </div>

          <div className="relative pb-44 pt-16">
            {/* Line */}
            <span className="absolute left-0 top-0 h-full -translate-x-1/2">
              <Image src={lineFirstSection} alt="line" className="h-full w-auto origin-top scale-x-[1.3]" />
            </span>
            <div className="relative">
              {/* Line Stop */}
              <span className="absolute -left-[2px] top-1/2 h-full w-auto -translate-y-[20%]">
                <Image src={lineStopFirstSection} alt="lineStop" className="size-8" />
              </span>
              <h1 className="bgOnText gra-blueToPurple font-fira bgOnText ml-20 w-fit text-5xl">Transform Ideas Into Reality</h1>
            </div>

            <p className="ml-20 mt-4 w-2/5 text-white opacity-70">
              At Nexus, we provide a platform for developers and designers to come together and work on exciting projects. Our focus is on learning
              and growth, offering both small and large projects, some paid and some for the experience.
            </p>
          </div>
        </section>

        {/* Bento Grid */}
        <motion.div
          initial="initial"
          whileInView="animate"
          transition={{
            staggerChildren: 0.05,
          }}
          className="max-w ml-12 grid w-[92%] max-w-[1280px] grid-flow-dense grid-cols-12 gap-4"
        >
          <HeaderBlock />
          <SocialsBlock />
          <AboutBlock />
          <LocationBlock />
          <EmailListBlock />
        </motion.div>
      </main>
    </SmoothScroll>
  );
}

const Block = ({ className, ...rest }) => {
  return (
    <motion.div
      variants={{
        initial: {
          scale: 0.5,
          y: 50,
          opacity: 0,
        },
        animate: {
          scale: 1,
          y: 0,
          opacity: 1,
        },
      }}
      transition={{
        type: "spring",
        mass: 3,
        stiffness: 400,
        damping: 50,
      }}
      className={twMerge("col-span-4 rounded-lg border border-zinc-700 bg-blackLight p-10", className)}
      {...rest}
    />
  );
};

const HeaderBlock = () => (
  <Block className="col-span-12 row-span-2 md:col-span-6">
    <img src="https://api.dicebear.com/8.x/lorelei-neutral/svg?seed=John" alt="avatar" className="mb-4 size-14 rounded-full" />
    <h1 className="mb-12 text-4xl font-medium leading-tight">
      Welcome to Nexus <span className="text-zinc-400">Make make collabration between developers and designers a seemless experience</span>
    </h1>
    <a href="#" className="flex items-center gap-1 hover:underline">
      Contact me <FiArrowRight />
    </a>
  </Block>
);

const SocialsBlock = () => (
  <>
    <Block
      whileHover={{
        rotate: "2.5deg",
        scale: 1.1,
      }}
      className="col-span-6 bg-red-500 md:col-span-3"
    >
      <a href="#" className="grid h-full place-content-center text-3xl text-white">
        <SiYoutube />
      </a>
    </Block>
    <Block
      whileHover={{
        rotate: "-2.5deg",
        scale: 1.1,
      }}
      className="col-span-6 bg-blackLight md:col-span-3"
    >
      <a href="#" className="grid h-full place-content-center text-3xl text-white">
        <SiGithub />
      </a>
    </Block>
    <Block
      whileHover={{
        rotate: "-2.5deg",
        scale: 1.1,
      }}
      className="col-span-6 bg-zinc-50 md:col-span-3"
    >
      <a href="#" className="grid h-full place-content-center text-3xl text-black">
        <SiTiktok />
      </a>
    </Block>
    <Block
      whileHover={{
        rotate: "2.5deg",
        scale: 1.1,
      }}
      className="col-span-6 bg-blue-500 md:col-span-3"
    >
      <a href="#" className="grid h-full place-content-center text-3xl text-white">
        <SiTwitter />
      </a>
    </Block>
  </>
);

const AboutBlock = () => (
  <Block className="col-span-12 text-3xl leading-snug">
    <p>
      Are you a developer looking to bring a designer’s vision to life?{" "}
      <span className="text-zinc-400">
        Or a designer searching for a developer to execute your creative ideas? At Nexus, we make collaboration effortless.
      </span>
    </p>
  </Block>
);

const LocationBlock = () => (
  <Block className="col-span-12 flex flex-col items-center gap-4 md:col-span-3">
    <FiMapPin className="text-3xl" />
    <p className="text-center text-lg text-zinc-400">Location</p>
  </Block>
);

const EmailListBlock = () => (
  <Block className="col-span-12 md:col-span-9">
    <p className="mb-3 text-lg">Join our mailing list</p>
    <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2">
      <input
        type="email"
        placeholder="Enter your email"
        className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-1.5 transition-colors focus:border-red-300 focus:outline-0"
      />
      <button
        type="submit"
        className="flex items-center gap-2 whitespace-nowrap rounded bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-300"
      >
        <FiMail /> Join the list
      </button>
    </form>
  </Block>
);
