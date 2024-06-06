"use client";
import Link from "next/link";
import Image from "next/image";
import Learn from "../.././public/images/landing-canvas.webp";
import Freelance from "../.././public/images/landing-resume.webp";
import Tools from "../.././public/images/landing-target.webp";
import ChattingPhone from "../.././public/images/landing-chatting.webp";
import Globe from "../.././public/images/landing-globe.png";

import DataPrivacy from "../.././public/images/landing-dtaprvcy.webp";
import GiftsInABag from "../.././public/images/landing-giftsinbag.webp";
import MedalAndTrophy from "../.././public/images/landing-medal.webp";
import TimeManagement from "../.././public/images/landing-timemngmnt_4x.webp";

import { useEffect, useCallback } from "react";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";
import SmoothScroll from "@/app/ui/components/SmoothScroll";
import Footer from "./ui/components/Footer";
import useEmblaCarousel from "embla-carousel-react";

import { Analytics } from "@vercel/analytics/react";

import "@/app/ui/Carousel.css";
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP, MotionPathPlugin, CustomEase);
}

const dataObj = [
  {
    heading: "Learn",
    imgName: Learn,
    desc: `We provide a wide range of learning tools, from doc-styled self pace courses, to video content. The choice is yours!`,
    url: "https://www.nexdev.org/learn",
  },
  {
    heading: "Freelance",
    imgName: Freelance,
    desc: `Think you’ve learned enough to start getting paid? There are endless opportunities here! Find a gig or job without having to go third party.`,
    url: "https://www.nexdev.org/learn",
  },
  {
    heading: "Tools",
    imgName: Tools,
    desc: `Looking for tools to help you on your coding journey? Check out our beginner friendly tools to help enhance your creativity.`,
    url: "https://www.nexdev.org/learn",
  },
];

const dataObj2 = [
  {
    heading: "Developers",
    desc: `Whether you’re a junior or senior level developer, what we offer is only restricted to your imagination. Think you know it all?
    Teach it to the community, and become a creator.`,
  },
  {
    heading: "Recruiters",
    desc: `Stop scrolling the web searching for the right developer to help you on your project because you’ve found the right place. Nexus helps in finding skilled developers ready for your tasks.`,
  },
];

const dataObj3 = [
  {
    heading: "Community",
    desc: `Unlike other course platforms, we provide communities where you can interact with others which smoothens out the learning process
    which can get intimidating at times.`,
  },
  {
    heading: "Productivity",
    desc: `An important step to becoming a good developer is learning when to take breaks. Can’t do it on your own? We got you covered. Set break
    intervals so you can go spend time AFK.`,
  },
  {
    heading: "User safety and positivity",
    desc: `On our platform we value a safe and positive environment which enables growth and an enjoyable learning experience. As a result, we
    are implementing parental controls policy for kids under the age of 14 years old.`,
  },
  {
    heading: "Giving back",
    desc: `It’s important to give back to the community, whether through donations or simply writing courses to share your knowledge. What good
    is knowledge if you can share it?`,
  },
];

export default function Home() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);
  useEffect(() => {
    if (emblaApi) {
      console.log(emblaApi.slideNodes());
    }
  }, [emblaApi]);

  return (
    <SmoothScroll>
      <Analytics />
      <main className="bg-gray gridbg font-bold">
        <section className="h-screen flex justify-evenly items-center">
          <article className="">
            <h1 className={`text-6xl leading-[1.2] text-black`}>
              A home for <br></br>
              <span className="text-primary">developers,</span> market<br></br> for <span className="text-primary">recruiters</span>
            </h1>
            <p className="text-primaryDark text-[1.75rem] md:my-8 my-12">Learn. Create. Explore.</p>
            <div className="flex items-center gap-4">
              {["signup", "login"].map((link) => (
                <Link
                  key={link}
                  href={`/accounts/${link}`}
                  className={`${
                    link === "login" ? "bg-primaryLight text-black" : "bg-primary text-white"
                  } w-24 text-center text-sm py-2.5 px-5 rounded-full mt-4`}
                >
                  {link === "login" ? "Login" : "Sign Up"}
                </Link>
              ))}
            </div>
          </article>

          <article className="flex gap-8 pt-64">
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-center w-52 h-72 bg-primaryLight rounded-3xl">
                <Image
                  src={TimeManagement}
                  width={225}
                  height={"auto"}
                  className="absolute z-20"
                  style={{ width: "auto", height: "auto", maxWidth: "none", maxHeight: "none" }}
                />
              </div>
              <div className="flex items-center justify-center w-52 h-72 bg-primaryLight rounded-3xl">
                <Image
                  src={GiftsInABag}
                  width={225}
                  height={"auto"}
                  className="absolute z-20"
                  style={{ width: "auto", height: "auto", maxWidth: "none", maxHeight: "none" }}
                />
              </div>
            </div>
            <div className="flex flex-col gap-8 mt-24">
              <div className="flex items-center justify-center w-52 h-72 bg-primaryLight rounded-3xl">
                <Image
                  src={DataPrivacy}
                  width={225}
                  height={"auto"}
                  className="absolute z-20"
                  style={{ width: "auto", height: "auto", maxWidth: "none", maxHeight: "none" }}
                />
              </div>
              <div className="flex items-center justify-center w-52 h-72 bg-primaryLight rounded-3xl">
                <Image
                  src={MedalAndTrophy}
                  width={225}
                  height={"auto"}
                  className="absolute z-20"
                  style={{ width: "auto", height: "auto", maxWidth: "none", maxHeight: "none" }}
                />
              </div>
            </div>
          </article>
        </section>

        {/* Video Section */}
        <section className="min-h-screen pt-32 m-12">
          <div className="bg-primaryLight h-[80vh] w-full rounded-xl flex items-center justify-center">Video</div>
        </section>

        <section className="h-screen flex flex-1 flex-col md:flex-row space-y-4 md:space-y-0 space-x-0 md:space-x-12 justify-center items-center px-6 md:px-12">
          {dataObj.map((item, i) => {
            return (
              <div
                key={item.heading}
                style={i === 1 ? { transform: "translateY(-15%)" } : {}}
                className="bg-primaryLight rounded-3xl w-full md:w-1/4 flex flex-col px-8 py-10 justify-center items-center text-center"
              >
                <Image src={item.imgName.src} width={200} height={200} className="-translate-y-2/3" />
                <div className="flex flex-col -mt-12">
                  <h1 className={`text-3xl text-primaryDark font-bold mb-6 ${item.heading === "Freelance" ? "-mt-2" : " -mt-8"}`}>{item.heading}</h1>
                  <p className="text-base text-black font-semibold mb-8">{item.desc} </p>
                </div>
                <Link href={item.url} className="text-sm py-2.5 px-5 bg-primary rounded-full text-white">
                  Learn More
                </Link>
              </div>
            );
          })}
        </section>

        <section className="h-svh">
          <h1 className={"text-4xl text-center font-bold text-primaryDark"}>Become a Developer or Recruiter</h1>
          <div className="flex items-center justify-between gap-16 w-[80%] mx-auto">
            <div className="w-1/2">
              <Image src={Globe} className="w-full" height="auto" />
            </div>
            <div className="flex flex-col gap-8 w-1/2">
              {dataObj2.map(({ heading, desc }) => {
                return (
                  <div key={heading} className="bg-primaryLight rounded-full flex flex-col justify-center w-full p-6 px-16">
                    <h1 className={"text-2xl text-primaryDark font-bold"}>{heading}</h1>
                    <p className={"text-black font-semibold text-sm mt-3"}>{desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="h-screen flex">
          <div className="flex items-center justify-center w-[45%] h-full bg-primaryLight rounded-xl">
            <Image src={ChattingPhone} width={400} height={600} alt="Man programming." />
          </div>

          <div className="flex pt-16 w-[55%] pr-20">
            <div className="mx-20 bg-primaryLight h-[26rem] p-1 w-2 rounded-full flex flex-col">
              <div className="bg-primary w-12 h-12 rounded-full" />
              <div className="bg-primaryLight w-12 h-12 rounded-full" />
              <div className="bg-primaryLight w-12 h-12 rounded-full" />
              <div className="bg-primaryLight w-12 h-12 rounded-full" />
            </div>

            <div>
              <h1 className={"text-4xl font-bold text-primaryDark mb-4"}>Our Features</h1>

              <div className="flex flex-col gap-8 mt-16 border-l-2">
                {dataObj3.map(({ heading, desc }) => {
                  return (
                    <div key={heading} className="flex flex-col w-full">
                      <h1 className={`font-bold text-2xl mb-2 ${heading === "Community" ? "text-primary" : "text-black opacity-75"}`}>{heading}</h1>
                      <p className="font-semibold text-black text-sm">{desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="h-screen w-full flex flex-col items-center">
          <div className="mt-20">
            <h1 className={"text-4xl font-bold text-primaryDark mb-4"}>How it works</h1>
          </div>
          <div className={`flex items-center justify-center md:w-auto p-4 md:h-full w-full h-full rounded-3xl`}>
            <div className="embla text-xl w-auto h-5/6 font-bold flex flex-col space-y-12 justify-center items-center">
              <div className="embla__viewport h-1/2 flex items-center justify-center" ref={emblaRef}>
                <div className="embla__container h-full w-full">
                  <div className="embla__slide bg-primaryLight rounded-3xl w-[8.2rem] h-full flex items-center justify-center">Slide 1</div>
                  <div className="embla__slide bg-primaryLight rounded-3xl w-[8.2rem] h-full flex items-center justify-center">Slide 2</div>
                  <div className="embla__slide bg-primaryLight rounded-3xl w-[8.2rem] h-full flex items-center justify-center">Slide 3</div>
                </div>
              </div>
              <div className="flex space-x-12">
                <button className="embla__prev text-sm px-4 py-2 text-black bg-primaryLight rounded-full" onClick={scrollPrev}>
                  Prev
                </button>
                <button className="embla__next text-sm px-4 py-2 text-black bg-primaryLight rounded-full" onClick={scrollNext}>
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="h-svh grid grid-cols-3">
          <div className="w-full h-full flex flex-col space-y-20 space-x-20 justify-center items-center">
            <div className="bg-primaryLight w-1/3 h-1/5 p-2 rounded-3xl" />
            <div className="bg-primaryLight w-1/3 h-1/5 p-2 rounded-3xl" />
          </div>

          <div className="w-full h-full flex flex-col space-y-8 justify-center items-center">
            <div className="bg-primaryLight w-3/4 h-1/3 p-2 rounded-3xl" />
            <h1 className={"text-[#12315B] text-4xl font-bold "}>Features</h1>
            <p className="w-4/5 text-center text-black text-sm ">
              Nexus offers a wide range of features to not only help you become a better developer, but to also network and find your place in the
              community.
            </p>
            <Link href={`/accounts/login`} className="text-sm py-2.5 px-5 bg-primary rounded-full text-white">
              Get Started
            </Link>
          </div>

          <div className="w-full h-full flex flex-col space-y-20 -space-x-20 justify-center items-center">
            <div className="bg-primaryLight w-1/3 h-1/5 p-2 rounded-3xl" />
            <div className="bg-primaryLight w-1/3 h-1/5 p-2 rounded-3xl" />
          </div>
        </section>
      </main>
      <Footer />
    </SmoothScroll>
  );
}
