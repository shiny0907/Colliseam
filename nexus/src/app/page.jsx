"use client";

// CSS FILES
import "@/app/ui/Carousel.css";

//NextUI Accordian
import { Accordion, AccordionItem } from "@nextui-org/accordion";

//EmblaCarousel
import useEmblaCarousel from "embla-carousel-react";

//Images
import Clock from "../../public/images/Clock.png";
import Goal from "../../public/images/Goal.png";
import ProjectManagement from "../../public/images/Project-Management.png";
import CommunitySectionPic from "../../public/images/Community-Section-Pic.jpg";
import CollaboratePic from "../../public/images/3D Mockup Laptop On Podium With Simple Background Style 1.png";
import TestimonialPic1 from "../../public/images/TestimonialPic.png";
import AboutUsPic from "../../public/images/AboutUsPic.png";

// Next/React
import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

// Components/Functions
import NavbarLanding from "./ui/components/landingComponents/NavbarLanding";
import FloatingShapes from "./ui/components/landingComponents/FloatingShapes";
import Footer from "./ui/components/landingComponents/Footer";

import SmoothScroll from "@/app/ui/components/landingComponents/SmoothScroll";

// Images/Icons
import NexusLogoIcon from "../../public/nexusbrand/logoIconTransparentBg.svg";
import { BsArrowLeft, BsPlusLg } from "react-icons/bs";
import { FaPlay } from "react-icons/fa";

// Animations/Libraries
import { useLenis } from "@studio-freight/react-lenis";
import { motion, useScroll, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { Loader } from "@react-three/drei";

export default function Home() {
  const lenis = useLenis();
  const [isFullScreen, setIsFullScreen] = useState(false);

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

  const { scrollYProgress } = useScroll({ target: videoContainerRef, offset: ["start 80%", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], ["40%", "90%"]);

  //Accordian
  const defaultContent =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

  //embla Carousl const
  const [emblaRef, emblaApi] = useEmblaCarousel();

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <SmoothScroll>
      <main className="relative bg-black text-white">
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

        <section className="flex h-[60vh] items-center">
          <div className="mx-auto w-[60vw] text-justify text-2xl font-semibold" style={{ textAlignLast: "center" }}>
            <h2>
              Imagine a place where creativity meets technology, where finding the perfect project partner is just a few clicks away. Nexus is that
              place-a platform built for designers and developers who are passionate about bringning ideas to life.
            </h2>
          </div>
        </section>

        <section className="font-futura flex min-h-[85vh] flex-col justify-between">
          <SectionTitle sectionName={"Community"} heading={"Engage with the Community"} subHeading={"Share, Learn & Grow"} />

          <div className="flex items-center justify-between">
            <div className="ml-[5vw] w-2/5">
              <h3 className="font-fira text-4xl font-semibold">Join the Conversation</h3>
              <p className="my-6 text-xl text-white/75">
                Navigate our feed with ease using a robust tag system. Tags ensure your question and contributions reach the right audience. Weather
                you're seeking advice or sharing knowledge, Nexus makes it easy.
              </p>
              <button className="button mt-2 bg-primary text-xl">Start Posting</button>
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
                  <Image src={ProjectManagement} className="w-3/5" />
                </div>
                <h1 className="font-fira my-8 whitespace-nowrap text-3xl font-bold text-primary">Tailored to Your Interests</h1>
                <p className="text-pretty text-lg font-semibold">
                  Nexus curates projects that align with your interests, ensuring you always find something that excites you.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black px-7 py-12 text-center">
                <div className="mx-auto mb-2 flex size-24 items-center justify-center rounded-full bg-[#cedeff]">
                  <Image src={Goal} className="w-3/5" />
                </div>
                <h1 className="font-fira my-8 whitespace-nowrap text-3xl font-bold text-primary">Flexible Opportunities</h1>
                <p className="text-pretty text-lg font-semibold">
                  From small, passion-driven endeavors to large-scale collaborations, Nexus offers projects that suit your needs.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black px-7 py-12 text-center">
                <div className="mx-auto mb-2 flex size-24 items-center justify-center rounded-full bg-[#cedeff]">
                  <Image src={Clock} className="w-3/5" />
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
              <Image src={CollaboratePic} className="w-[90%]" />
            </div>

            <div className="w-[45%]">
              <h1 className="font-fira mb-10 text-2xl text-white/90">
                Once you find the perfect project, it's time to get to work-and Nexus makes collaboration effortless
              </h1>

              <Accordion variant="splitted">
                {[
                  { title: "Organize Your Workflow", content: defaultContent },
                  { title: "Real-Time Communication", content: defaultContent },
                  { title: "Stay in Sync", content: defaultContent },
                ].map(({ title, content }) => (
                  <AccordionItem
                    key={title}
                    aria-label={title}
                    indicator={<BsPlusLg className="size-6" />}
                    title={title}
                    className="my-2 rounded-xl border border-white/10 bg-[#151515]"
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

            <div className="embla mt-12 flex w-full" ref={emblaRef}>
              {[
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
              ].map(({ message, image, name, job }) => (
                <div className="embla__slide flex flex-col items-center gap-8">
                  <p className="w-[60vw] text-center text-2xl font-semibold leading-relaxed">{message}</p>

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

            <button className="embla__next flex h-12 w-12 items-center justify-center rounded-full bg-blackLight" onClick={scrollPrev}>
              <BsArrowLeft className="rotate-180 stroke-1" />
            </button>
          </div>
        </section>

        {/* About Us Section */}
        <section>
          <div className="flex min-h-fit flex-col place-content-center items-center bg-black py-20">
            <SectionTitle sectionName={"About Us"} heading={"Discover the Vision Behind Nexus"} subHeading={"Our Values"} />

            <div className="mt-10 flex w-full flex-row px-10 pt-10">
              <div className="min-h-96 w-2/6">
                <Accordion variant="splitted" className="h-full place-content-between">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Collaboration"
                    className="my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Innovation"
                    className="my-1 w-3/5 rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Community"
                    className="my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                </Accordion>
              </div>
              <div className="flex min-h-96 w-2/6 flex-col place-content-center p-16">
                <Image src={AboutUsPic} width={"18rem"} height={"18rem"} className="place-self-center" />
              </div>

              <div className="min-h-96 w-2/6">
                <Accordion variant="splitted" className="h-full place-content-between">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Learning"
                    className="my-1 w-3/5 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Integrity"
                    className="my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<BsPlusLg className="size-6" />}
                    title="Excellence"
                    className="my-1 w-3/5 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </section>


        <section>

            <div className='min-h-fit w-full py-14 px-10 flex flex-col gap-8 bg-black'>
              <h1 className='text-5xl text-white font-extrabold text-center whitespace-nowrap leading-tight'>
                Why Wait? Join Nexus <span className="gra-blueToCyan">Today!</span>
              </h1>
              <p className='text-white/40 text-xl text-center text-pretty'>
                Nexus isn’t just another platform—it’s the key to unlocking your creative <br />potential and turning ideas into reality. 
              </p>
              <div className='flex flex-row gap-5 mt-10 place-items-center justify-center'>

                <buton className="rounded-full font-semibold bg-white text-black text-xl px-5 py-2 h-fit w-fit"> Join Now </buton>
                <buton className="rounded-full font-semibold bg-neutral-900 text-white text-xl px-5 py-2 h-fit w-fit"> Back to top </buton>

              </div>
            </div>

          </section>

        {/* Footer */}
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
