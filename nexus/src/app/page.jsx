"use client";

// CSS FILES
import "@/app/ui/Anims.css";
import "@/app/ui/Carousel.css";

 //NextUI Accordian
 import {Accordion, AccordionItem} from "@nextui-org/accordion";

//EmblaCarousel
import useEmblaCarousel from 'embla-carousel-react';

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
  const [emblaRef, emblaApi] = useEmblaCarousel()

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])


  return (
    <SmoothScroll>
      <main className="font-futura relative bg-bodybg text-white">
        <Leva collapsed={true} />
        <div className="absolute left-0 top-0 z-[100] h-screen w-full">
          <Canvas camera={{ position: [0, 0, 2.5], fov: 35 }}>
            <Suspense fallback={null}>
              <FloatingShapes />
            </Suspense>
          </Canvas>
          <Loader containerStyles={{ position: "fixed", top: 0, left: 0, background: "#111", zIndex: 300, scale: 2, height: "100vh" }} />
        </div>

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

            <video src="/exampleVid.mp4" className="h-full w-full object-cover" muted loop preload="auto">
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
                <div className="mt-14 flex h-fit w-full overflow-hidden flex-row justify-center gap-4 px-12">
                <div className="mt-14 flex h-fit w-1/2 flex-col justify-center gap-4 px-12">
                  <h3 className="font-fira pb-8 text-3xl font-semibold text-white"> Join the Conversation </h3>
                  {/* <h3 className="font-futura text-2xl text-white/75"> */}
                  <h3 className="font-futura text-lg text-white/75">
                    Navigate our feed with ease using a robust tag system. Tags ensure your question and contributions reach the right audience. Weather
                    you're seeking advice or sharing knowledge, Nexus makes it easy.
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

<div className='min-h-screen bg-zinc-950   flex flex-col place-content-center items-center'>

<div className='h-auto'>

  <h3 className=' text-lg text-center text-blue-700 font-medium'> Projects </h3>
  <h2 className=' text-4xl text-center text-white font-bold'> Seamless Project Discovery </h2>
  <h3 className=' text-2xl text-center text-slate-400 font-semibold'> Find Your Next Big Project </h3>

</div>
<div className='h-1/2 flex flex-row w-full place-content-center p-14 gap-10'> 
  
  <div className='min-h-fit w-64 bg-black rounded-xl border border-zinc-800 flex flex-col place-items-center py-7 px-5 gap-6'> 
    
    <div className='min-h-16 w-16 bg-blue-300 rounded-full flex flex-col place-content-center items-center'>

    <Image src={ProjectManagement} width={44} height={44} />

    </div>

    <h3 className=' text-blue-700 text-lg font-bold text-center'> Tailored to Your Interests </h3>

    <p className=' text-center text-white text-sm font-semibold'> Nexus curates projects that align with your interests, ensuring you always find something that excites you. </p>
    
     </div>
  <div className='min-h-fit w-64 bg-black rounded-xl border border-zinc-800 flex flex-col place-items-center py-7 px-5 gap-6'> 
    
    <div className='min-h-16 w-16 bg-blue-300 rounded-full flex flex-col place-content-center items-center'>

    <Image src={Goal} width={44} height={44} />

    </div>

    <h3 className=' text-blue-700 text-lg font-bold text-center'> Flexible Opportunities </h3>

    <p className=' text-center text-white text-sm font-semibold'> From small, passion-driven endeavors to large-scale collaborations, Nexus offers projects that suit your needs. </p>
    
     </div>
  <div className='min-h-fit w-64 bg-black rounded-xl border border-zinc-800 flex flex-col place-items-center py-7 px-5 gap-6'> 
    
    <div className='min-h-16 w-16 bg-blue-300 rounded-full flex flex-col place-content-center items-center'>

    <Image src={Clock} width={44} height={44} />

    </div>

    <h3 className=' text-blue-700 text-lg font-bold text-center'> Get Started Quickly </h3>

    <p className=' text-center text-white text-sm font-semibold'> You can quickly browse through available projects, view details, and join the ones that resonate with you. </p>
    
     </div>

 </div>

</div>

</section>


{/* Collaborate Section */}
<section>

            <div className='min-h-screen bg-black flex flex-col place-content-center items-center'>

            <div className='h-auto'>

              <h3 className=' text-lg text-center text-blue-700 font-medium'> Collaborate </h3>
              <h2 className=' text-4xl text-center text-white font-bold'> Collaborate with Ease </h2>
              <h3 className=' text-2xl text-center text-slate-400 font-semibold'> Work Together, Smarter </h3>

            </div>
            <div className='h-1/2 flex flex-row w-full gap-3 px-14'> 
              
              <div className='w-1/2 h-80 flex flex-col mt-14 px-12 justify-center'> 
              
              <Image src={CollaboratePic} width={"auto"} height={"75%"} />

              </div>
              <div className='w-1/2 h-96 flex flex-col mt-14 items-end'>

              <p className='text-white font-medium text-lg text-left text-pretty mb-5 dark'>
                Once you find the perfect project, it's time to get to work-and Nexus makes collaboration <span className=' text-blue-700 font-medium text-lg text-left text-pretty'> effortless </span>
              </p>
              

      <Accordion variant="splitted">
      <AccordionItem key="1" aria-label="Accordion 1" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Organize Your Workflow" className='bg-neutral-950 text-white border border-white/10 my-1 dark rounded-xl' >
        {defaultContent}
      </AccordionItem>
      <AccordionItem key="2" aria-label="Accordion 2" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Real-Time Communication" className='bg-neutral-950 text-white border border-white/10 my-1 dark rounded-xl' >
        {defaultContent}
      </AccordionItem>
      <AccordionItem key="3" aria-label="Accordion 3" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Stay in Sync" className='bg-neutral-950 text-white border border-white/10 my-1 dark rounded-xl' >
        {defaultContent}
      </AccordionItem>
    </Accordion>

              </div>

            </div>

          </div>

          </section>
      

  {/* Testimonial Section */}
  <section>

            <div className='min-h-fit py-40 bg-neutral-950 flex flex-col place-content-center items-center'>

            <div className='h-auto'>

              <h3 className=' text-lg text-center text-blue-700 font-medium'> Testimonial </h3>
              <h2 className=' text-4xl text-center text-white font-bold'> What Our Users Say </h2>
              <h3 className=' text-2xl text-center text-slate-400 font-semibold'> Join Thousands Who Trust Nexus </h3>

            </div>
            
            <div className='flex flex-row items-center justify-items-center px-7'>

            <button className="embla__prev col-span-2 rounded-full p-2 bg-white w-fit" onClick={scrollPrev}>
            <Image src={ArrowLeft} width={"1.75rem"} height={"1.75rem"} className="rotate-180" />
      </button>

            <div className="embla w-full items-center justify-items-center" ref={emblaRef}>    

<div className="embla__container">
  <div className="embla__slide flex flex-col items-center gap-5">

  <p className='text-white/75 text-center text-pretty font-medium text-base w-3/4  mt-10'>
    I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
  </p>
  <div className='flex flex-row gap-3'>
    <div><Image src={TestimonialPic1} width={"3rem"} height={"3rem"}  /></div>
    <div className='flex flex-col gap-0'> 

      <h2 className='text-white font-medium text-sm'>Abraham A.</h2>
      <p className='text-white font-normal text-sm'>Full-Stack Developer</p>

    </div>
  </div>

  </div>
  <div className="embla__slide flex flex-col items-center gap-5">

  <p className='text-white/75 text-center text-pretty font-medium text-base w-3/4 mt-10'>
    I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
  </p>
  <div className='flex flex-row gap-3'>
    <div><Image src={TestimonialPic1} width={"3rem"} height={"3rem"}  /></div>
    <div className='flex flex-col gap-0'> 

      <h2 className='text-white font-medium text-sm'>Abraham A.</h2>
      <p className='text-white font-normal text-sm'>Full-Stack Developer</p>

    </div>
  </div>

  </div>
  <div className="embla__slide flex flex-col items-center gap-5">

  <p className='text-white/75 text-center text-pretty font-medium text-base w-3/4 mt-10'>
    I’ve always struggled to find the right projects and people to work with. Nexus changed that for me. The platform’s project discovery feature helped me land a dream collaboration with a developer who perfectly complemented my design skills.
  </p>
  <div className='flex flex-row gap-3'>
    <div><Image src={TestimonialPic1} width={"3rem"} height={"3rem"}  /></div>
    <div className='flex flex-col gap-0'> 

      <h2 className='text-white font-medium text-sm'>Abraham A.</h2>
      <p className='text-white font-normal text-sm'>Full-Stack Developer</p>

    </div>
  </div>

  </div>
  
</div>

    </div>


    <button className="embla__next col-span-2 rounded-full p-2 bg-white w-fit" onClick={scrollNext}>
    <Image src={ArrowLeft} width={"1.75rem"} height={"1.75rem"}  />
      </button>

            </div>

      </div>

          </section>

    
    {/* About Us Section */}
    <section>

<div className='min-h-fit py-20 bg-black flex flex-col place-content-center items-center'>

  <div className='h-auto'>

    <h3 className=' text-lg text-center text-blue-700 font-medium'> About Us </h3>
    <h2 className=' text-4xl text-center text-white font-bold'> Discover the Vision Behind Nexus </h2>
    <h3 className=' text-2xl text-center text-slate-400 font-semibold'> Our Values </h3>

  </div>
  <div className='flex flex-row w-full px-10 pt-10 mt-10'>

    <div className='min-h-96 w-2/6'>

      <Accordion variant="splitted" className=' place-content-between h-full'>
      <AccordionItem key="1" aria-label="Accordion 1" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Collaboration" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 place-self-end rounded-xl' >
      {defaultContent}
      </AccordionItem>
      <AccordionItem key="2" aria-label="Accordion 2" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Innovation" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 rounded-xl' >
      {defaultContent}
      </AccordionItem>
      <AccordionItem key="3" aria-label="Accordion 3" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Community" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 place-self-end rounded-xl' >
      {defaultContent}
      </AccordionItem>
      </Accordion>
    
    </div>
    <div className='min-h-96 w-2/6 p-16 flex flex-col place-content-center'>
      <Image src={AboutUsPic} width={"18rem"} height={"18rem"} className=" place-self-center" />
    </div>
    
    <div className='min-h-96 w-2/6'>

      <Accordion variant="splitted" className=' place-content-between h-full'>
      <AccordionItem key="1" aria-label="Accordion 1" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Learning" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 place-self-start rounded-xl' >
      {defaultContent}
      </AccordionItem>
      <AccordionItem key="2" aria-label="Accordion 2" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Integrity" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 place-self-end rounded-xl' >
      {defaultContent}
      </AccordionItem>
      <AccordionItem key="3" aria-label="Accordion 3" indicator={<Image src={PlusIcon} width={"1.5rem"} height={"1.5rem"} />} title="Excellence" className='bg-neutral-950 text-white border border-white/10 my-1 dark w-3/5 place-self-start rounded-xl' >                
      {defaultContent}
      </AccordionItem>
      </Accordion>

</div>

  </div>
</div>

</section>


      </main>
    </SmoothScroll>
  );
}
