"use client";

// Next/React
import { useEffect, useState, Suspense, useCallback, useRef } from "react";
import Image from "next/image";

// Components/Sections/Functions
import NavbarLanding from "./ui/components/landingComponents/NavbarLanding";
import SlideshowSec from "./ui/components/landingComponents/SlideshowSec";
import FeatureSec from "./ui/components/landingComponents/FeatureSec";
import CustomScrollbar from "./ui/components/landingComponents/CustomScrollbar";

import QuickFindPic from "../../public/images/quickfindpic.png";

// Images/Icons
import { BiArrowBack } from "react-icons/bi";

import UserDefaultPic from "public/images/default-jobs.jpg";

import useEmblaCarousel from "embla-carousel-react";
import SmoothScroll from "@/app/ui/components/landingComponents/SmoothScroll";
import SpecialButton from "./ui/components/landingComponents/SpecialButton";
import Link from "next/link";

export default function Home() {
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

  const [isActive, setIsActive] = useState(false);
  const previousState = useRef(isActive);

  useEffect(() => {
    if (previousState.current === true && isActive === false) {
      setShowContent(true);
    }
    previousState.current = isActive;
  }, [isActive]);

  return (
    <SmoothScroll>
      <CustomScrollbar />
      <main className="font-outfit relative bg-black text-white">
        <NavbarLanding />

        <header className="font-outfit mb-24 flex h-[60vh] items-end justify-between px-10">
          <h1 className="text-[5vw] leading-tight">
            Find Collaborators.
            <br />
            Make Projects.
            <br />
            Build Your Future.
          </h1>

          <div className="flex w-[35vw] flex-col items-end gap-4">
            <p className="font-outfit text-right text-2xl text-white/75">
              Join a network of developers and designers working on real-world projects. Gain experience, showcase your skills, and make meaningful
              connections.
            </p>

            <div className="my-2 flex items-center gap-4">
              <Link href="/signup">
                <SpecialButton icon={<BiArrowBack className="size-4 rotate-[140deg] xl:size-5 2xl:size-7 3xl:size-10 4xl:size-12" />}>
                  Get Started
                </SpecialButton>
              </Link>

              <Link href="/signup">
                <SpecialButton borderWidth="border" bgColor="tranparent" borderColor="border-primary" textColor="text-primary">
                  View Projects
                </SpecialButton>
              </Link>
            </div>
          </div>
        </header>

        <SlideshowSec />

        {/* Information Section */}
        <section id="whyus" className="my-24 flex justify-between px-10">
          <h1 className="font-mont text-[3.4vw] font-medium">Why Us</h1>

          <p className="font-outfit mt-2 max-w-[50vw] text-2xl text-white/75">
            Finding the right people to collaborate with can be difficult. Most projects are either too serious, require too many qualifications, or
            don’t offer a casual learning environment.
            <br />
            <br />
            Colliseam is a platform designed for young creatives—especially high school graduates and early-career professionals.
          </p>
        </section>

        <FeatureSec />

        <section id="quickfind" className="mx-10 flex h-[90vh] justify-between">
          <article className="flex w-2/5 flex-col justify-between">
            <div>
              <h1 className="font-mont text-[3.4vw] font-medium">Quick Find</h1>
              <p className="mt-2 text-2xl text-white/75">QuickFind is your hub for finding and creating projects.</p>
            </div>

            <p className="text-2xl text-white/75">
              Instantly integrate with GitHub to gather all your repositories and turn them into projects. Want to start fresh? Use the Create Project
              feature to launch a new project directly on Colliseam.
            </p>
          </article>

          <article className="Featured-Gradient flex h-full w-2/5 items-center justify-center rounded-3xl">
            <Image src={QuickFindPic} className="h-[80%] w-auto" alt="featured mobile view picture" />
          </article>
        </section>

        {/* Testimonial Section */}
        <section id="testimonial" className="mt-24 flex h-screen flex-col items-center justify-center">
          <div className="text-center text-xl font-semibold 2xl:text-2xl 3xl:text-3xl 4xl:text-4xl">
            <h3 className="text-xl font-medium text-primary">Testimonial</h3>
            <h2 className="font-head my-2 text-3xl xl:text-4xl 2xl:text-5xl 3xl:text-6xl 4xl:text-7xl">What Our Users Say</h2>
            <h2 className="text-xl text-white/75 2xl:text-2xl 3xl:text-3xl 4xl:text-4xl">Join Thousands Who Trust Colliseam</h2>
          </div>

          <div className="mx-auto flex w-[90vw] items-center justify-center">
            <button className="embla__prev rounded-full bg-blackLight p-4" onClick={scrollPrev}>
              <BiArrowBack className="size-4 xl:size-5 2xl:size-7 3xl:size-10 4xl:size-12" />
            </button>

            <main className="flex w-full flex-col items-center gap-8">
              <div
                className="embla flex w-full cursor-grab pt-12"
                onPointerUp={(e) => e.target.classList.remove("!cursor-grabbing")}
                onPointerDown={(e) => e.target.classList.add("!cursor-grabbing")}
                ref={emblaRef}
              >
                <div className="embla__container">
                  {[
                    {
                      message: `Colliseam made it so much easier to find the right projects and collaborate effectively. The project discovery feature connected me with the perfect developer for my skills. The integrated dashboard and chat system kept everything organized, making collaboration smooth and efficient.`,
                      image: UserDefaultPic,
                      name: "Sarah L.",
                      job: "UX Designer",
                    },
                    {
                      message: `As a developer, Colliseam helped me quickly find talented designers to collaborate with. The dashboard made task management straightforward, and the chat feature ensured we stayed aligned throughout the project. Colliseam has streamlined the way I work with others.`,
                      image: UserDefaultPic,
                      name: "John M.",
                      job: "Full-Stack Developer",
                    },
                    {
                      message: `The Colliseam community is incredibly supportive. Whenever I have coding issues or need advice, I can easily find help through the feed and tagging system. Colliseam has not only been a tool but also a network where I’ve learned and grown as a developer.`,
                      image: UserDefaultPic,
                      name: "Emily R.",
                      job: "Front-End Developer",
                    },
                    {
                      message: `Colliseam offers everything I need for successful project management in one place. From finding collaborators to staying organized, the platform is seamless. The dashboard keeps my projects on track, and the chat function is ideal for quick updates. Colliseam has significantly improved my workflow.`,
                      image: UserDefaultPic,
                      name: "Michael T.",
                      job: "Graphic Designer",
                    },
                  ].map(({ message, image, name, job }, i) => (
                    <div key={i} className="embla__slide flex select-none flex-col items-center gap-8">
                      <p className="relative w-[60vw] text-center text-lg font-semibold leading-relaxed xl:text-xl 2xl:text-2xl 3xl:text-3xl">
                        {message}
                        <span className="absolute -left-12 -top-10 block h-full rotate-[16deg] text-7xl font-extrabold text-primary 2xl:-left-16 2xl:-top-16 2xl:text-[100px]">
                          "
                        </span>
                        <span className="absolute -bottom-10 -right-12 block h-full rotate-[16deg] text-7xl font-extrabold text-primary 2xl:-bottom-16 2xl:-right-16 2xl:text-[100px]">
                          "
                        </span>
                      </p>

                      <div className="flex items-center gap-3">
                        <Image src={image} className="size-12 rounded-full 2xl:size-14 3xl:size-20 4xl:size-24" alt={`${name}'s avatar`} />
                        <div className="flex flex-col gap-0">
                          <h2 className="text-base font-medium leading-snug xl:text-lg 2xl:text-xl 3xl:text-3xl 4xl:text-4xl">{name}</h2>
                          <p className="text-sm font-semibold text-white/70 2xl:text-base 3xl:text-xl 4xl:text-2xl">{job}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 2xl:gap-3 3xl:gap-4">
                {scrollSnaps.map((_, index) => (
                  <DotButton
                    key={index}
                    onClick={() => onDotButtonClick(index)}
                    className={`size-2 rounded-full duration-300 xl:size-[10px] 2xl:size-3 3xl:size-4 4xl:size-5 ${selectedIndex === index ? "w-3 bg-primary 2xl:w-6 3xl:w-8 4xl:w-12" : "bg-white"}`}
                  />
                ))}
              </div>
            </main>

            <button className="embla__next rounded-full bg-blackLight p-4" onClick={scrollNext}>
              <BiArrowBack className="size-4 rotate-180 xl:size-5 2xl:size-7 3xl:size-10 4xl:size-12" />
            </button>
          </div>
        </section>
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
