"use client";

// CSS FILES
import "@/app/ui/Anims.css";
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
import ArrowLeft from "../../public/images/arrow-left-sm.png";
import PlusIcon from "../../public/images/plus-01.png";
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
import { BsPlusLg } from "react-icons/bs";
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
      <main className="font-futura relative bg-bodybg text-white">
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
          {/* Grid Lines */}
          {["left-16", "right-16", "-bottom-12 left-0 w-full h-[1px] top-auto"].map((customClass) => (
            <div key={customClass} className={`absolute top-0 h-[110vh] w-[1px] bg-white opacity-5 ${customClass}`}></div>
            // <div key={customClass} className={`absolute top-0 h-[110vh] w-[1px] bg-white opacity-5 ${customClass}`}></div>
          ))}

          {/* <div className="relative mt-24 flex w-[60%] flex-col items-center text-center"> */}
          <div className="relative mt-24 flex w-[60%] flex-col items-center text-center">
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

            <video src="/exampleVid.mp4" className="h-full w-full object-cover" autoPlay muted loop preload="auto">
              Your browser does not support the video tag.
            </video>
          </motion.div>
        </section>

        <section className="min-h-fit py-28">
          <div className="has-[]:height:40vh mx-auto my-auto flex w-full flex-col place-content-center items-center bg-black p-3">
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">
              Imagine a place where creativity meets technology, where finding the perfect project partner is just a few{" "}
            </h2>
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">
              clicks away. Nexus is that place-a platform built for designers and developers who are passionate about
            </h2>
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">bringning ideas to life.</h2>
          </div>
          <div className="has-[]:height:40vh mx-auto my-auto flex w-full flex-col place-content-center items-center bg-black p-3">
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">
              Imagine a place where creativity meets technology, where finding the perfect project partner is just a few{" "}
            </h2>
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">
              clicks away. Nexus is that place-a platform built for designers and developers who are passionate about
            </h2>
            <h2 className="FillHeading text-pretty text-center font-sans text-xl font-semibold">bringning ideas to life.</h2>
          </div>
        </section>

        <section>
          <div className="bg-gray-950 flex min-h-screen flex-col place-content-center items-center">
            <div className="h-auto">
              <h3 className="text-center text-2xl font-medium text-primary"> Community </h3>
              <h2 className="font-fira text-center text-5xl font-bold text-white"> Engage with the Community </h2>
              <h3 className="text-center text-3xl font-semibold text-white/75"> Share, Learn & Grow </h3>
            </div>
            <div className="flex h-fit w-full flex-row gap-3">
              <div className="mt-14 flex h-fit w-full flex-row justify-center gap-4 overflow-hidden px-12">
                <div className="mt-14 flex h-fit w-1/2 flex-col justify-center gap-4 px-12">
                  <h3 className="font-fira pb-8 text-3xl font-semibold text-white"> Join the Conversation </h3>
                  {/* <h3 className="font-futura text-2xl text-white/75"> */}
                  <h3 className="font-futura text-lg text-white/75">
                    Navigate our feed with ease using a robust tag system. Tags ensure your question and contributions reach the right audience.
                    Weather you're seeking advice or sharing knowledge, Nexus makes it easy.
                  </h3>
                  <button className="mt-8 w-fit rounded-full bg-primary px-4 py-2 text-lg font-bold text-white"> Start Posting </button>
                </div>
                <div className="mt-14 flex h-fit w-1/2 flex-col items-end">
                  <Image src={CommunitySectionPic} width={"75%"} height={384} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex min-h-screen flex-col place-content-center items-center bg-zinc-950">
            <div className="h-auto">
              <h3 className="text-center text-2xl font-medium text-primary"> Projects </h3>
              <h2 className="font-fira text-center text-5xl font-bold text-white"> Seamless Project Discovery </h2>
              <h3 className="text-center text-3xl font-semibold text-white/75"> Find Your Next Big Project </h3>
            </div>
            <div className="flex h-1/2 w-full flex-row place-content-center gap-10 p-14">
              <div className="flex min-h-fit w-64 flex-col place-items-center gap-6 rounded-xl border border-zinc-800 bg-black px-5 py-7">
                <div className="flex min-h-16 w-16 flex-col place-content-center items-center rounded-full bg-blue-300">
                  <Image src={ProjectManagement} width={44} height={44} />
                </div>

                <h3 className="text-center text-lg font-bold text-blue-700"> Tailored to Your Interests </h3>

                <p className="text-center text-sm font-semibold text-white">
                  {" "}
                  Nexus curates projects that align with your interests, ensuring you always find something that excites you.{" "}
                </p>
              </div>
              <div className="flex min-h-fit w-64 flex-col place-items-center gap-6 rounded-xl border border-zinc-800 bg-black px-5 py-7">
                <div className="flex min-h-16 w-16 flex-col place-content-center items-center rounded-full bg-blue-300">
                  <Image src={Goal} width={44} height={44} />
                </div>

                <h3 className="text-center text-lg font-bold text-blue-700"> Flexible Opportunities </h3>

                <p className="text-center text-sm font-semibold text-white">
                  {" "}
                  From small, passion-driven endeavors to large-scale collaborations, Nexus offers projects that suit your needs.{" "}
                </p>
              </div>
              <div className="flex min-h-fit w-64 flex-col place-items-center gap-6 rounded-xl border border-zinc-800 bg-black px-5 py-7">
                <div className="flex min-h-16 w-16 flex-col place-content-center items-center rounded-full bg-blue-300">
                  <Image src={Clock} width={44} height={44} />
                </div>

                <h3 className="text-center text-lg font-bold text-blue-700"> Get Started Quickly </h3>

                <p className="text-center text-sm font-semibold text-white">
                  {" "}
                  You can quickly browse through available projects, view details, and join the ones that resonate with you.{" "}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Collaborate Section */}
        <section>
          <div className="flex min-h-screen flex-col place-content-center items-center bg-black">
            <div className="h-auto">
              <h3 className="text-center text-2xl font-medium text-primary"> Collaborate </h3>
              <h2 className="font-fira text-center text-5xl font-bold text-white"> Collaborate with Ease </h2>
              <h3 className="text-center text-3xl font-semibold text-white/75"> Work Together, Smarter </h3>
            </div>
            <div className="flex h-1/2 w-full flex-row gap-3 px-14">
              <div className="mt-14 flex h-80 w-1/2 flex-col justify-center px-12">
                <Image src={CollaboratePic} width={"auto"} height={"75%"} />
              </div>
              <div className="mt-14 flex h-96 w-1/2 flex-col items-end">
                <p className="dark mb-5 text-pretty text-left text-lg font-medium text-white">
                  Once you find the perfect project, it's time to get to work-and Nexus makes collaboration{" "}
                  <span className="text-pretty text-left text-lg font-medium text-blue-700"> effortless </span>
                </p>

                <Accordion variant="splitted">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Organize Your Workflow"
                    className="dark my-1 rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Real-Time Communication"
                    className="dark my-1 rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Stay in Sync"
                    className="dark my-1 rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section>
          <div className="flex min-h-fit flex-col place-content-center items-center bg-neutral-950 py-40">
            <div className="h-auto">
              <h3 className="text-center text-2xl font-medium text-primary"> Testimonial </h3>
              <h2 className="font-fira text-center text-5xl font-bold text-white"> What Our Users Say </h2>
              <h3 className="text-center text-3xl font-semibold text-white/75"> Join Thousands Who Trust Nexus </h3>
            </div>

            <div className="flex flex-row items-center justify-items-center px-7">
              <button className="embla__prev col-span-2 w-fit rounded-full bg-white p-2" onClick={scrollPrev}>
                <Image src={ArrowLeft} width={"1.75rem"} height={"1.75rem"} className="rotate-180" />
              </button>

              <div className="embla w-full items-center justify-items-center" ref={emblaRef}>
                <div className="embla__container">
                  <div className="embla__slide flex flex-col items-center gap-5">
                    <p className="mt-10 w-3/4 text-pretty text-center text-base font-medium text-white/75">
                      I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
                    </p>
                    <div className="flex flex-row gap-3">
                      <div>
                        <Image src={TestimonialPic1} width={"3rem"} height={"3rem"} />
                      </div>
                      <div className="flex flex-col gap-0">
                        <h2 className="text-sm font-medium text-white">Abraham A.</h2>
                        <p className="text-sm font-normal text-white">Full-Stack Developer</p>
                      </div>
                    </div>
                  </div>
                  <div className="embla__slide flex flex-col items-center gap-5">
                    <p className="mt-10 w-3/4 text-pretty text-center text-base font-medium text-white/75">
                      I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
                    </p>
                    <div className="flex flex-row gap-3">
                      <div>
                        <Image src={TestimonialPic1} width={"3rem"} height={"3rem"} />
                      </div>
                      <div className="flex flex-col gap-0">
                        <h2 className="text-sm font-medium text-white">Abraham A.</h2>
                        <p className="text-sm font-normal text-white">Full-Stack Developer</p>
                      </div>
                    </div>
                  </div>
                  <div className="embla__slide flex flex-col items-center gap-5">
                    <p className="mt-10 w-3/4 text-pretty text-center text-base font-medium text-white/75">
                      I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project
                      discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
                    </p>
                    <div className="flex flex-row gap-3">
                      <div>
                        <Image src={TestimonialPic1} width={"3rem"} height={"3rem"} />
                      </div>
                      <div className="flex flex-col gap-0">
                        <h2 className="text-sm font-medium text-white">Abraham A.</h2>
                        <p className="text-sm font-normal text-white">Full-Stack Developer</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button className="embla__next col-span-2 w-fit rounded-full bg-white p-2" onClick={scrollNext}>
                <Image src={ArrowLeft} width={"1.75rem"} height={"1.75rem"} />
              </button>
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section>
          <div className="flex min-h-fit flex-col place-content-center items-center bg-black py-20">
            <div className="h-auto">
              <h3 className="text-center text-2xl font-medium text-primary"> About Us </h3>
              <h2 className="font-fira text-center text-5xl font-bold text-white"> Discover the Vision Behind Nexus </h2>
              <h3 className="text-center text-3xl font-semibold text-white/75"> Our Values </h3>
            </div>
            <div className="mt-10 flex w-full flex-row px-10 pt-10">
              <div className="min-h-96 w-2/6">
                <Accordion variant="splitted" className="h-full place-content-between">
                  <AccordionItem
                    key="1"
                    aria-label="Accordion 1"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Collaboration"
                    className="dark my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Innovation"
                    className="dark my-1 w-3/5 rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Community"
                    className="dark my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-neutral-950 text-white"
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
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Learning"
                    className="dark my-1 w-3/5 place-self-start rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="2"
                    aria-label="Accordion 2"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Integrity"
                    className="dark my-1 w-3/5 place-self-end rounded-xl border border-white/10 bg-neutral-950 text-white"
                  >
                    {defaultContent}
                  </AccordionItem>
                  <AccordionItem
                    key="3"
                    aria-label="Accordion 3"
                    indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />}
                    title="Excellence"
                    className="dark my-1 w-3/5 place-self-start rounded-xl border border-white/10 bg-neutral-950 text-white"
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
