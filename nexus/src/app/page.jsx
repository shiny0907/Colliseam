"use client";

// Next/React
import { useEffect, useState, Suspense, useCallback } from "react";
import Image from "next/image";

// Components/Sections/Functions
import NavbarLanding from "./ui/components/landingComponents/NavbarLanding";
import HeroText from "./ui/components/landingComponents/HeroText";
import FloatingShapes from "./ui/components/landingComponents/FloatingShapes";
import SlideshowSec from "./ui/components/landingComponents/SlideshowSec";

import CommunitySec from "./ui/components/landingComponents/CommunitySec";
import FeatureSec from "./ui/components/landingComponents/FeatureSec";
import CTASec from "./ui/components/landingComponents/CTASec";

import TextReveal from "./ui/components/landingComponents/TextReveal";
import Footer from "./ui/components/landingComponents/Footer";

import CustomScrollbar from "./ui/components/landingComponents/CustomScrollbar";

import SectionTitle from "./ui/components/landingComponents/SectionTitle";
import { Accordion, AccordionItem } from "@nextui-org/accordion";

// Images/Icons
import { BsArrowLeftCircleFill } from "react-icons/bs";
import { BiPlus } from "react-icons/bi";

import Chat from "../../public/icons/landing-chat.svg";
import Workflow from "../../public/icons/landing-workflow.svg";
import Sync from "../../public/icons/landing-sync.svg";

import CollaboratePic from "../../public/images/3D Mockup Laptop On Podium With Simple Background Style 1.png";
import TestimonialPic1 from "../../public/images/TestimonialPic.png";
import AboutUsPic from "../../public/images/AboutUsPic.png";

// Animations/Libraries
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { Loader } from "@react-three/drei";

import useEmblaCarousel from "embla-carousel-react";
import SmoothScroll from "@/app/ui/components/landingComponents/SmoothScroll";

export default function Home() {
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

  useEffect(() => {
    document.body.classList.add("no-scrollbar");
  }, []);

  return (
    <SmoothScroll>
      <Leva collapsed={true} flat={true} />
      <CustomScrollbar />
      <main className="font-futura relative bg-black text-white">
        <div className="absolute left-0 top-0 z-[100] h-screen w-full">
          <Canvas camera={{ position: [0, 0, 2.5], fov: 35 }}>
            <Suspense fallback={null}>
              <FloatingShapes />
            </Suspense>
          </Canvas>
        </div>
        <Loader containerStyles={{ position: "fixed", top: 0, left: 0, background: "#111", scale: 2, height: "100vh" }} />

        <NavbarLanding />
        <HeroText />

        {/* Slideshow */}
        <SlideshowSec />

        <TextReveal
          message={`Imagine a place where creativity meets technology, where finding the perfect project partner is just a few clicks away. Nexus is that place-a platform built for designers and developers who are passionate about bringing ideas to life.`}
        />

        <CommunitySec />
        <FeatureSec />

        {/* Collaborate Section */}
        <section className="flex h-screen flex-col justify-between pt-[8vh]">
          <SectionTitle sectionName={"Collaborate"} heading={"Collaborate with Ease"} subHeading={"Work Together, Smarter"} />

          <div className="mx-auto flex w-[90vw] items-center justify-between">
            <div className="flex w-1/2 flex-col justify-center self-end overflow-hidden">
              <Image src={CollaboratePic} className="w-[90%]" alt="Collaborate Section Image" />
            </div>

            <div className="w-[45%]">
              <h1 className="font-futura mb-10 text-2xl text-white/90">
                Once you find the perfect project, it's time to get to work-and Nexus makes collaboration effortless
              </h1>

              <Accordion className="p-0" variant="splitted">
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
                      indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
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
            <button className="embla__prev" onClick={scrollPrev}>
              <BsArrowLeftCircleFill className="size-9" />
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
                    className={`size-3 rounded-full bg-white duration-300 ${selectedIndex === index ? "w-7 !bg-primary" : ""}`}
                  />
                ))}
              </div>
            </main>

            <button className="embla__next" onClick={scrollNext}>
              <BsArrowLeftCircleFill className="size-9 rotate-180" />
            </button>
          </div>
        </section>

        {/* About Us Section */}
        <section className="flex min-h-fit flex-col place-content-center items-center bg-black py-20">
          <SectionTitle sectionName={"About Us"} heading={"Discover the Vision Behind Nexus"} subHeading={"Our Values"} />

          <div className="mt-10 flex w-full p-10">
            <div className="min-h-96 w-2/6">
              <Accordion variant="splitted" className="h-full place-content-between">
                <AccordionItem
                  key="1"
                  aria-label="Accordion 1"
                  indicator={<BiPlus className="size-6" />}
                  title="Collaboration"
                  className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
                >
                  {defaultContent}
                </AccordionItem>
                <AccordionItem
                  key="2"
                  aria-label="Accordion 2"
                  indicator={<BiPlus className="size-6" />}
                  title="Innovation"
                  className="my-1 w-fit max-w-64 rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
                >
                  {defaultContent}
                </AccordionItem>
                <AccordionItem
                  key="3"
                  aria-label="Accordion 3"
                  indicator={<BiPlus className="size-6" />}
                  title="Community"
                  className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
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
                  indicator={<BiPlus className="size-6" />}
                  title="Learning"
                  className="my-1 w-fit max-w-64 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
                >
                  {defaultContent}
                </AccordionItem>
                <AccordionItem
                  key="2"
                  aria-label="Accordion 2"
                  indicator={<BiPlus className="size-6" />}
                  title="Integrity"
                  className="my-1 w-fit max-w-64 place-self-end rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
                >
                  {defaultContent}
                </AccordionItem>
                <AccordionItem
                  key="3"
                  aria-label="Accordion 3"
                  indicator={<BiPlus className="size-6" />}
                  title="Excellence"
                  className="my-1 w-fit max-w-64 place-self-start rounded-xl border border-white/10 bg-[#151515] text-white duration-300"
                  classNames={{
                    indicator: "data-[open=true]:rotate-45 duration-300 rtl:data-[open=true]:rotate-45",
                  }}
                >
                  {defaultContent}
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </section>

        <TextReveal
          message={`Behind Nexus is a team of developers, designers, who are passionate about creating a platform that truly serves its users. We’re here to support you every step of the way, whether you’re looking for your next project, seeking advice, or ready to collaborate with others.`}
        />

        <CTASec />
        <Footer />
      </main>
    </SmoothScroll>
  );
}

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
