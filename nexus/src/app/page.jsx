"use client";

import Link from "next/link";
import Image from "next/image";
import Learn from "../.././public/assets-image/learn.png";
import Freelance from "../.././public/assets-image/freelance.png";
import Tools from "../.././public/assets-image/tools.png";
import { Analytics } from "@vercel/analytics/react";
import { useRef } from "react";
import { useIntersection } from "react-use"
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';


// Icons: https://icons8.com/icons
// Helpful: https://angrytools.com/gradient/
// https://webdevresources.info/

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Home() {
  // gsap.registerPlugin(ScrollTrigger);
  let landText = useRef(null);
  let landSlogan = useRef(null);
  let landButton = useRef(null);

  let landPnl1 = useRef(null);
  let landPnl2 = useRef(null);
  let landPnl3 = useRef(null);
  let landPnl4 = useRef(null);
  
  useGSAP(() => {
    gsap.to(landText, { y: -10, opacity: 1 });
    gsap.to(landSlogan, { y: -5, opacity: 1, delay: 0.5 });
    gsap.to(landButton, { y: -3, opacity: 1, delay: 1.1 });

  });

  let theSlogans = useRef(null);
  useGSAP(
    () => {
      const slogans = gsap.utils.toArray('.slogan');
      slogans.forEach((slogan) => {
        gsap.to(slogan, {
          x: -20,
          opacity: 1,
          scrollTrigger: {
            trigger: slogan,
            start: 'top bottom',
            end: 'bottm 20%',
            scrub: true,
            // markers: true,
          },
        });
      });
    },
    { scope: theSlogans }
  );

  let theLandLearns = useRef(null);

  useGSAP(
    () => {
      const landLearn = gsap.utils.toArray('.landLearns');
      landLearn.forEach((learn) => {
        gsap.to(learn, {
          scale: 1.1,
          translateX: 20,
          opacity: 1,
          stagger: 0.5,
          scrollTrigger: {
            trigger: learn,
            start: 'top bottom',
            end: 'top 10%',
            scrub: true,
            // markers: true,
          },
        });
      });
    },
    { scope: theLandLearns }
  );


  return (
    <>
      <Analytics />
      {/* <SmoothScroll> */}
      {/* <ReactLenis
        root
        options={{ lerp: 0.1, duration: 1.5, smoothTouch: true }}
      > */}
      <div className="bg-[#E2E7EB] flex flex-col  ">
        <div className="h-svh flex flex-row mt-12">
          <div className="flex flex-col justify-center -mt-48 p-12 w-full md:w-1/2">
            <h1
              ref={(el) => (landText = el)}
              className=" opacity-0 translate-y-10 text-6xl text-[#1E1E1E] font-bold"
            >
              A home for <span className="text-[#00317D]">developers,</span>{" "}
              market for <span className="text-[#00317D]">recruiters</span>
            </h1>
            <p
              ref={(el) => (landSlogan = el)}
              className="opacity-0 translate-y-5 text-[#396BB7] text-lg font-semibold"
            >
              Learn. Create. Explore.
            </p>
            <div
              ref={(el) => (landButton = el)}
              className="opacity-0 translate-y-5 flex space-x-2 mt-2"
            >
              <Link
                className="w-max bg-[#00317D] text-white font-bold py-1 px-5 rounded-full text-lg"
                href="/accounts/signup"
              >
                Sign Up
              </Link>
              <Link
                href="/accounts/login"
                className="text-xl font-bold py-1 px-5"
              >
                Login
              </Link>
            </div>
          </div>

          <div className="hidden md:flex flex-col justify-items-center h-4 -space-y-12 pl-24">
            <div className="flex flex-row space-x-4 space-y-24">
              <div ref={(el) => (landPnl1 = el)} className="w-48 h-72 bg-[#D9D9D9] p rounded-xl" />
              <div ref={(el) => (landPnl2 = el)} className="w-48 h-72 bg-[#D9D9D9] p rounded-xl" />
            </div>
            <div className="flex flex-row space-x-4 space-y-24">
              <div ref={(el) => (landPnl3 = el)} className="w-48 h-48 bg-gradient-to-b from-[#D9D9D9] to-transparent p rounded-xl" />
              <div ref={(el) => (landPnl4 = el)} className="w-48 h-52 bg-gradient-to-b from-[#D9D9D9] to-transparent p rounded-xl" />
            </div>
          </div>
        </div>

        <div ref={theLandLearns} className="h-svh flex flex-col md:flex-row space-x-0 md:space-x-12 justify-center items-center px-0 md:px-12 ">
          {/* <div><Image src={Learn} width={140} height={140} alt="" /></div>
          <div><Image src={Freelance} width={140} height={140} alt="" /></div>
          <div><Image src={Tools} width={140} height={140} alt="" /></div> */}
          <div
          className="landLearns -translate-x-80 opacity-0 flex flex-col p-4 w-full md:w-1/4 justify-center items-center text-center"
          >
            {/* <div className="mb-2"> */}
              <Image src={Learn} width={140} height={140} alt="" />
            {/* </div> */}
            <h1 className="text-2xl text-[#00317D] font-bold">Learn</h1>
            <p className="font-semibold">
              We provide a wide range of learning tools, from doc-styled self
              pace courses, to video content. The choice is yours!
            </p>
          </div>

          <div
            className="landLearns -translate-x-80 opacity-0 flex flex-col p-4 w-full md:w-1/4 justify-center items-center text-center"
          >
            {/* <div className="mb-2 flex items-center "> */}
              <Image src={Freelance} width={100} height={100} alt="" />
            {/* </div> */}
            <h1 className="text-2xl text-[#00317D] font-bold">Freelance</h1>
            <p className="font-semibold">
              Think you’ve learned enough to start getting paid? Let’s go! Find
              a gig or job without having to go 3rd party.
            </p>
          </div>

          <div
            className="landLearns -translate-x-80 opacity-0 flex flex-col p-4 w-full md:w-1/4 justify-center items-center text-center"
          >
            <div className="mb-2">
              <Image src={Tools} width={120} height={120} alt="" />
            </div>
            <h1 className="text-2xl text-[#00317D] font-bold">Tools</h1>
            <p className="font-semibold">
              Looking for tools to help you on your coding journey? Check out
              our beginner friendly, intuitive tools to help enhance your
              creativity and projects.
            </p>
          </div>
        </div>
        <div className="h-svh flex items-center space-x-12">
            <div className="w-[50rem] h-[30rem] bg-[#D9D9D9] p rounded-r-xl" />
            <div ref={theSlogans} className=" text-left flex flex-col relative font-bold text-8xl text-sky-900">
              <h1 className="slogan translate-x-80 opacity-0">LEARN.</h1>
              <h1 className="slogan translate-x-80 opacity-0">CREATE.</h1>
              <h1 className="slogan translate-x-80 opacity-0">EXPLORE.</h1>
            </div>
        </div>
        <div className="h-svh grid items-center justify-items-center md:justify-items-start">
            <div className="ml-12 flex items-center justify-center md:w-[65rem] h-[35rem] bg-[#4161C3] rounded-xl">
                <div className="flex flex-col justify-center space-y-6 h-full p-12">
                  <div className="w-3/4 px-2">
                    <h1 className="text-3xl font-bold text-white drop-shadow-lg">A home for developers, market for recruiters</h1>
                  </div>
                  <div className="bg-gray-200 rounded-xl flex flex-col justify-center max-h-28 grow p-2">
                    <h1 className="text-xl text-sky-900 font-bold ">Developers</h1>
                    <p className="text-stone-900 font-semibold text-wrap">
                      Whether you’re a junior or senior level developer, what we offer is only restricted to your imagination. 
                      Think you know it all? Teach it to the community, and become a creator.
                    </p>
                  </div>

                  <div className="bg-gray-200 rounded-xl flex flex-col justify-center max-h-28 grow p-2">
                    <h1 className="text-xl text-sky-900 font-bold ">Recruiters  & Skill seekers</h1>
                    <p className="text-stone-900 font-semibold">
                    Stop scrolling the web searching for the right developer to help you on your project because you’ve found the right place. 
                    Nexus is your last stop in finding skilled and well-trained developers ready for your tasks.
                    </p>
                  </div>

                </div>
                <div className="md:ml-auto w-[100rem] h-5/6 bg-zinc-300 rounded-xl -mr-48 " />
            </div>
        </div>
      </div>
      {/* </SmoothScroll> */}
      {/* </ReactLenis> */}
    </>
  );
}
