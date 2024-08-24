"use client";
import "@/app/ui/Carousel.css";

// Next/React
import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

// Components/Functions
import NavbarLanding from "./ui/components/landingComponents/NavbarLanding";
import FloatingShapes from "./ui/components/landingComponents/FloatingShapes";
import Footer from "./ui/components/landingComponents/Footer";
import { Accordion, AccordionItem } from "@nextui-org/accordion";

// Images/Icons
import { BsArrowLeft } from "react-icons/bs";
import { BiChevronRight, BiPlus } from "react-icons/bi";
import { FaPlay } from "react-icons/fa";

import ProjectManagement from "../../public/images/Project-Management.png";
import Clock from "../../public/images/Clock.png";
import Goal from "../../public/images/Goal.png";
import Chat from "../../public/icons/landing-chat.svg";
import Workflow from "../../public/icons/landing-workflow.svg";
import Sync from "../../public/icons/landing-sync.svg";

import CommunitySectionPic from "../../public/images/Community-Section-Pic.jpg";
import CollaboratePic from "../../public/images/3D Mockup Laptop On Podium With Simple Background Style 1.png";
import TestimonialPic1 from "../../public/images/TestimonialPic.png";
import AboutUsPic from "../../public/images/AboutUsPic.png";

// Animations/Libraries
import { useLenis } from "@studio-freight/react-lenis";
import { motion, useScroll, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { Loader } from "@react-three/drei";

import useEmblaCarousel from "embla-carousel-react";
import SmoothScroll from "@/app/ui/components/landingComponents/SmoothScroll";

export default function Home() {
  const lenis = useLenis();
  const [isFullScreen, setIsFullScreen] = useState(false);

  const videoContainerRef = useRef(null);

  const fullscreenAndPlay = () => {
    if (isFullScreen) return;
    setIsFullScreen(true);
    videoContainerRef.current.classList.add("fullscreen");
    videoContainerRef.current.currentTime = 0;
    // videoContainerRef.current.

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

  const { scrollYProgress } = useScroll({ target: videoContainerRef, offset: ["start 80%", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], ["40%", "90%"]);

  //Accordian
  const defaultContent =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

  //embla Slider

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const { selectedIndex, scrollSnaps, onDotButtonClick } = useDotButton(emblaApi);

  return (
    <SmoothScroll>
      <main className="font-futura relative bg-black text-white">
        <Leva collapsed={true} flat={true} />
        <div className="absolute left-0 top-0 z-[100] h-screen w-full">
          <Canvas camera={{ position: [0, 0, 2.5], fov: 35 }}>
            <Suspense fallback={null}>
              <FloatingShapes />
            </Suspense>
          </Canvas>
        </div>
        <Loader containerStyles={{ position: "fixed", top: 0, left: 0, background: "#111", scale: 2, height: "100vh" }} />

        <NavbarLanding isFullScreen={isFullScreen} />

        <header className="relative flex min-h-[86vh] items-center justify-center">
          <div className="relative mt-24 flex w-[60%] flex-col items-center text-center">
            <h1 className="font-fira whitespace-nowrap text-6xl font-extrabold leading-tight 2xl:text-7xl 3xl:text-8xl">
              A Place Where<span className="gra-blueToCyan"> Developers</span>
              <br /> and <span className="gra-blueToCyan">Designers</span> Unite
            </h1>
            <p className="my-10 text-2xl font-semibold text-white/75 xl:text-3xl">
              Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
            </p>
            <div className="flex justify-center gap-4 font-bold">
              <Link href="/accounts/login" className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-lg text-black">
                Sign In
              </Link>
              <button onClick={scrollToVideo} className="flex items-center gap-2 rounded-full bg-blackLight px-4 py-2 text-lg">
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

            <video src="/exampleVid.mp4" className="h-screen w-screen object-cover" autoPlay muted loop preload="none">
              Your browser does not support the video tag.
            </video>
          </motion.div>
        </section>

        <TextReveal
          message={`Imagine a place where creativity meets technology, where finding the perfect project partner is just a few clicks away. Nexus is that
      place-a platform built for designers and developers who are passionate about bringning ideas to life.`}
        />

        <section className="flex min-h-[85vh] flex-col justify-between">
          <SectionTitle sectionName={"Community"} heading={"Engage with the Community"} subHeading={"Share, Learn & Grow"} />

          <div className="flex items-center justify-between">
            <div className="ml-[5vw] w-2/5">
              <h3 className="font-fira text-4xl font-semibold">Join the Conversation</h3>
              <p className="my-6 text-xl text-white/75">
                Navigate our feed with ease using a robust tag system. Tags ensure your question and contributions reach the right audience. Weather
                you're seeking advice or sharing knowledge, Nexus makes it easy.
              </p>
              <button className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-lg text-white">Start Posting</button>
            </div>
            <div className="w-2/5 self-end overflow-hidden">
              <Image src={CommunitySectionPic} alt="3dlaptop" className="w-full" />
            </div>
          </div>
        </section>

        <section className="flex h-screen flex-col bg-[#151515] pt-[8vh]">
          <SectionTitle sectionName={"Projects"} heading={"Seamless Project Discovery"} subHeading={"Find Your Next Big Project"} />

          <div className="flex flex-grow items-center justify-center">
            <div className="mx-auto grid w-[90vw] grid-cols-3 gap-16">
              <div className="rounded-xl border border-white/5 bg-black px-7 py-12 text-center">
                <div className="mx-auto mb-2 flex size-24 items-center justify-center rounded-full bg-[#cedeff]">
                  <Image src={ProjectManagement} className="w-3/5" alt="feature section Icon" />
                </div>
                <h1 className="font-fira my-8 whitespace-nowrap text-3xl font-bold text-primary">Tailored to Your Interests</h1>
                <p className="text-pretty text-lg font-semibold">
                  Nexus curates projects that align with your interests, ensuring you always find something that excites you.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black px-7 py-12 text-center">
                <div className="mx-auto mb-2 flex size-24 items-center justify-center rounded-full bg-[#cedeff]">
                  <Image src={Goal} className="w-3/5" alt="feature section Icon" />
                </div>
                <h1 className="font-fira my-8 whitespace-nowrap text-3xl font-bold text-primary">Flexible Opportunities</h1>
                <p className="text-pretty text-lg font-semibold">
                  From small, passion-driven endeavors to large-scale collaborations, Nexus offers projects that suit your needs.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black px-7 py-12 text-center">
                <div className="mx-auto mb-2 flex size-24 items-center justify-center rounded-full bg-[#cedeff]">
                  <Image src={Clock} className="w-3/5" alt="feature section Icon" />
                </div>
                <h1 className="font-fira my-8 whitespace-nowrap text-3xl font-bold text-primary">Get Started Quickly</h1>
                <p className="text-pretty text-lg font-semibold">
                  You can quickly browse through available projects, view details, and join the ones that resonate with you.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Collaborate Section */}
        <section className="flex h-screen flex-col justify-between pt-[8vh]">
          <SectionTitle sectionName={"Collaborate"} heading={"Collaborate with Ease"} subHeading={"Work Together, Smarter"} />

          <div className="mx-auto flex w-[90vw] items-center justify-between">
            <div className="flex w-1/2 flex-col justify-center self-end overflow-hidden">
              <Image src={CollaboratePic} className="w-[90%]" alt="Collaborate Section Image" />
            </div>

            <div className="w-[45%]">
              <h1 className="font-fira mb-10 text-2xl text-white/90">
                Once you find the perfect project, it's time to get to work-and Nexus makes collaboration effortless
              </h1>

              <Accordion variant="splitted">
                {[
                  { title: "Organize Your Workflow", content: defaultContent, image: Workflow },
                  { title: "Real-Time Communication", content: defaultContent, image: Chat },
                  { title: "Stay in Sync", content: defaultContent, image: Sync },
                ].map(({ title, content, image }) => (
                  <AccordionItem
                    key={title}
                    aria-label={title}
                    title={title}
                    indicator={<BiPlus className="size-6 rotate-180" />}
                    startContent={<Image src={image} className="size-8" alt={`${title}'s icon`} />}
                    className="my-2 rounded-xl border border-white/10 bg-[#151515]"
                    classNames={{
                      indicator: "rotate-0 data-[open=true]:rotate-0 rtl:-rotate-180 rtl:data-[open=true]:rotate-0",
                    }}
                  >
                    {content}
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="flex h-screen flex-col items-center justify-center bg-[#151515] pt-[8vh]">
          <SectionTitle sectionName={"Testimonial"} heading={"What Our Users Say"} subHeading={"Join Thousands Who Trust Nexus"} />

          <div className="mx-auto flex w-[90vw] items-center justify-center">
            <button className="embla__prev flex h-12 w-12 items-center justify-center rounded-full bg-blackLight" onClick={scrollPrev}>
              <BsArrowLeft className="stroke-1" />
            </button>

            <main className="flex w-full flex-col items-center gap-8">
              <div className="embla flex w-full pt-12" ref={emblaRef}>
                <div className="embla__container">
                  {[
                    {
                      message: `I’ve always struggled to find the right projects and people to work with. With Nexus, I hope to minimize that 
                      struggle, and help others land their dream projects and create amazing things together. If you give people the right
                      tools, they can create wonderful things.`,
                      image: TestimonialPic1,
                      name: "Abraham A.",
                      job: "Founder/CEO",
                    },
                    {
                      message: `I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.`,
                      image: TestimonialPic1,
                      name: "Abraham A.",
                      job: "Full-Stack Developer",
                    },
                    {
                      message: `I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.`,
                      image: TestimonialPic1,
                      name: "Abraham A.",
                      job: "Full-Stack Developer",
                    },
                    {
                      message: `I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.`,
                      image: TestimonialPic1,
                      name: "Abraham A.",
                      job: "Full-Stack Developer",
                    },
                  ].map(({ message, image, name, job }, i) => (
                    <div key={i} className="embla__slide flex flex-col items-center gap-8">
                      <p className="relative w-[60vw] text-center text-2xl font-semibold leading-relaxed">
                        {message}
                        <span className="absolute -left-16 -top-16 block h-full rotate-[16deg] text-[100px] font-extrabold text-primary">"</span>
                        <span className="absolute -bottom-16 -right-16 block h-full rotate-[16deg] text-[100px] font-extrabold text-primary">"</span>
                      </p>

                      <div className="flex items-center gap-3">
                        <Image src={image} className="size-12" alt={`${name}'s avatar`} />
                        <div className="flex flex-col gap-0">
                          <h2 className="text-lg font-medium leading-snug">{name}</h2>
                          <p className="text-md font-semibold text-white/70">{job}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {scrollSnaps.map((_, index) => (
                  <DotButton
                    key={index}
                    onClick={() => onDotButtonClick(index)}
                    className={`size-3 rounded-full bg-white/70 duration-300 ${selectedIndex === index ? "w-7 !bg-primary" : ""}`}
                  />
                ))}
              </div>
            </main>

            <button className="embla__next flex h-12 w-12 items-center justify-center rounded-full bg-blackLight" onClick={scrollNext}>
              <BsArrowLeft className="rotate-180 stroke-1" />
            </button>
          </div>
        </section>

        {/* About Us Section */}
        <section>
          <div className="flex min-h-fit flex-col place-content-center items-center bg-black py-20">
            <SectionTitle sectionName={"About Us"} heading={"Discover the Vision Behind Nexus"} subHeading={"Our Values"} />

            <div className="mt-10 flex w-full p-10">
              <div className="min-h-96 w-2/6">
                <Accordion variant="splitted" className="h-full place-content-between">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Collaboration"
                    className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Innovation"
                    className="my-1 w-fit max-w-64 rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Community"
                    className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                </Accordion>
              </div>
              <div className="flex min-h-96 w-2/6 flex-col place-content-center">
                <Image src={AboutUsPic} alt="about us pic" width={"18rem"} height={"18rem"} className="place-self-center" />
              </div>

              <div className="min-h-96 w-2/6">
                <Accordion variant="splitted" className="h-full place-content-between duration-300">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Learning"
                    className="my-1 w-fit max-w-64 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Integrity"
                    className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<BiChevronRight className="size-6 rotate-180" />}
                    title="Excellence"
                    className="my-1 w-fit max-w-64 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  >
                    {defaultContent}
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </section>

        <TextReveal
          message={`Imagine a place where creativity meets technology, where finding the perfect project partner is just a few clicks away. Nexus is that place-a platform built for designers and developers who are passionate about bringning ideas to life.`}
        />

        <section className="mx-auto mb-24 flex w-[60vw] flex-col gap-12">
          <h1 className="font-fira whitespace-nowrap text-center text-5xl font-extrabold leading-tight">
            Why Wait? Join Nexus <span className="gra-blueToCyan">Today!</span>
          </h1>

          <p className="text-pretty text-center text-3xl text-white/75">
            Nexus isn’t just another platform—it’s the key to unlocking your creative <br />
            potential and turning ideas into reality.
          </p>

          <div className="flex justify-center gap-4 font-bold">
            <Link href="/accounts/login" className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-lg text-black">
              Join Now
            </Link>
            <button className="flex items-center gap-2 rounded-full bg-blackLight px-4 py-2 text-lg">Back to top</button>
          </div>
        </section>

        <Footer />
      </main>
    </SmoothScroll>
  );
}

const SectionTitle = ({ sectionName, heading, subHeading }) => {
  return (
    <div className="text-center text-2xl font-semibold">
      <h3 className="font-medium text-primary">{sectionName}</h3>
      <h2 className="font-fira my-2 text-5xl">{heading}</h2>
      <h3 className="text-white/75">{subHeading}</h3>
    </div>
  );
};

const TextReveal = ({ message }) => {
  return (
    <section className="flex h-[80vh] items-center">
      <h1 className="font-futura mx-auto w-[58vw] text-justify text-2xl" style={{ textAlignLast: "center" }}>
        {message}
      </h1>
    </section>
  );
};

const useDotButton = (emblaApi) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);

  const onDotButtonClick = useCallback(
    (index) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
    },
    [emblaApi],
  );

  const onInit = useCallback((emblaApi) => {
    setScrollSnaps(emblaApi.scrollSnapList());
  }, []);

  const onSelect = useCallback((emblaApi) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on("reInit", onInit).on("reInit", onSelect).on("select", onSelect);
  }, [emblaApi, onInit, onSelect]);

  return {
    selectedIndex,
    scrollSnaps,
    onDotButtonClick,
  };
};

const DotButton = (props) => {
  const { children, ...restProps } = props;

  return (
    <button type="button" {...restProps}>
      {children}
    </button>
  );
};
