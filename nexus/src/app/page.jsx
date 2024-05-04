"use client";
import Link from "next/link";
import Image from "next/image";
import Learn from "../.././public/landing-images/canvas.webp";
import Freelance from '../.././public/landing-images/resume.webp'
import Tools from "../.././public/landing-images/target.webp";
import ChattingPhone from "../.././public/landing-images/chatting.webp"
import Config from "../.././public/landing-images/systemconfig.webp";
import Plane2 from "../.././public/assets-image/ppr-air-flip.png";
import gsap from "gsap"; // GSAP
import Preloader from '@/utils/Preloader'

import { Analytics } from "@vercel/analytics/react";
import { useRef, useState, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";


import { IoSearchSharp } from "react-icons/io5";
import { IoIosArrowDropleft } from "react-icons/io";
import { IoIosArrowDropright } from "react-icons/io";
import { IoIosArrowDropleftCircle } from "react-icons/io";
import { IoIosArrowDroprightCircle } from "react-icons/io";

import {AlergiaWideBold} from '@/utils/fonts/font'


// Icons: https://icons8.com/icons
// Helpful: https://angrytools.com/gradient/
// https://webdevresources.info/
// https://unicode.org/emoji/charts/full-emoji-list.html

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP, MotionPathPlugin, CustomEase);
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
  // panels
  useGSAP( () => {
    const pnls = gsap.utils.toArray('.panel');
    pnls.forEach( (pnl) => {
      gsap.to(pnl, {
        translateY: -6,
        opacity: 1,
        duration: 1
      })
    }) 
  })

  useGSAP( () => {
    const pnls = gsap.utils.toArray('.panel2');
    pnls.forEach( (pnl) => {
      gsap.to(pnl, {
        translateY: 6,
        opacity: 1,
        duration: 1
      })
    }) 
  })

  // end of panel animations
  useGSAP( () => {
    gsap.to('.planee', {
      // duration: 20,
      rotate: -2,
      opacity:0,
      motionPath: 'M1920,0Q1627.50675,765.688569,960,540t-960,539.999999',
      ease: CustomEase.create("custom", "M0,0 C0,0.704 0.904,0.216 0.964,0.995 0.977,0.998 0.989,1 1,1 "),

      scrollTrigger: {
        trigger: '.planee',
        toggleActions: 'play none none reset' ,
        start: 'top top',
        end: '+=600',
        scrub: true,
      }
    })
  });

  let theLandLearns = useRef(null);

  useGSAP(
    () => {
      const landLearn = gsap.utils.toArray('.landTexts');
      landLearn.forEach((learn) => {
        gsap.to(learn, {
          scale: 1,
          translateX: 20,
          opacity: 1,
          stagger: 0.2,
          scrollTrigger: {
            trigger: learn,
            toggleActions: 'play none none reset' ,
          },
          duration: 0.5
        });
      });
    },
    { scope: theLandLearns }
  );

  // let theSlogans = useRef(null);
  // useGSAP(
  //   () => {
  //     const slogans = gsap.utils.toArray('.slogan');
  //     slogans.forEach((slogan) => {
  //       gsap.to(slogan, {
  //         x: -20,
  //         opacity: 1,
  //         scrollTrigger: {
  //           trigger: slogan,
  //           toggleActions: 'play none none reset' ,
  //         },
  //       });
  //     });
  //   },
  //   { scope: theSlogans }
  // );
  
  let sloganSection = useRef(null);

  useGSAP( () => {
    gsap.to(sloganSection, {
      scrollTrigger: {
        trigger: ".sloganVideo",
        start: 'top top',
        end: '+=780',
        scrub: true,
        pinSpacing: true,
        pin: true,
      },
      // duration: 20,
    })
  })

  useGSAP( () => {
    gsap.to('.aniVideo', {
      translateY: 10,
      opacity: 1,
      scrollTrigger: {
        trigger: '.aniVideo',
        // toggleActions: 'play none none reset' ,
        start: 'top top',
        scrub: true,
      }
    })
  })

  useGSAP( () => {
    gsap.to('.sololearn', {
      translateX: 4,
      opacity: 1,
      scrollTrigger: {
        trigger: '.sololearn',
        start: 'top top',
        end: '+=45',
        scrub: true
      },
      // ease: "slow(0.7,0.7,false)",
    })
  })

  useGSAP( () => {
    gsap.to('.solodocs', {
      translateX: -4,
      opacity: 1,
      scrollTrigger: {
        trigger: '.sololearn',
        start: 'top top',
        end: '+=70',
        scrub: true
      },
      ease: "slow(0.7,0.7,false)",
    })
  })

  useGSAP( () => {
    gsap.to('.chat', {
      translateY: -4,
      opacity: 1,
      stagger: 1.5,
      scrollTrigger: {
        trigger: '.chat',
        toggleActions: 'play none reverse reset' ,
        start: 'top top',
        end: '+=150',
        // scrub: true
      },
      ease: "bounce.in",
      duration: .8,
    })
  } )

  let theEnd = useRef(null);
  useGSAP( () => {
    gsap.to('.end', {
      translateY: -6,
      opacity: 0,
      scrollTrigger: {
        trigger: '.end',
        toggleActions: 'play none reverse reset' ,
        start: 'top top',
        // pinSpacing: false
        // end: '+=800',
        // scrub: true,
      }
    })
  })

  useGSAP( () => {
    const endd = gsap.utils.toArray('.end2');
    endd.forEach((en) => {
      gsap.to(en, {
        translateY: -10,
        opacity: 1,
        // stagger: 2,
        scrollTrigger: {
          trigger: en,
          toggleActions: 'play none reverse reset' ,
          start: 'top center',
          end: '+=365',
          // pinSpacer: false,
          // pinSpacing: false,
          // pin: true,
          // pin: true,
          scrub: true,
        }
      })
    })
  })

  useGSAP( () => {
    // const endd = gsap.utils.toArray('.endPin');
    // endd.forEach((en) => {
      gsap.to('.endPin', {
        // translateY: -10,
        // opacity: 1,
        // stagger: 2,
        scrollTrigger: {
          trigger: '.endPin',
          toggleActions: 'play none reverse reset' ,
          start: 'top center',
          end: '+=3',
          // pinSpacer: false,
          pinSpacing: true,
          pin: true,
          // pin: true,
          scrub: true,
        }
      })
    // })
  })

  return (
    <>
      <Analytics />
      <Preloader />
      <div className="bg-[#E2E7EB] flex flex-col  ">
        <div className={`${AlergiaWideBold.className} h-svh flex justify-center flex-row mt-12`}>
          <div className="flex flex-col justify-center items-center -mt-48 p-12 w-full md:w-3/5">
            <div>
            <h1
              ref={(el) => (landText = el)}
              className={`opacity-0 translate-y-10 text-[4rem] leading-[5.5rem] text-[#1E1E1E] font-bold`}
            >
              A home for <br></br><span className="text-[#00317D]">developers,</span>{" "}
              market<br></br> for <span className="text-[#00317D]">recruiters</span>
            </h1>
            <p
              ref={(el) => (landSlogan = el)}
              className="opacity-0 translate-y-5  text-[#396BB7] text-lg font-semibold"
            >
              Learn. Create. Explore.
            </p>
            <div
              ref={(el) => (landButton = el)}
              className="opacity-0 translate-y-5 flex items-center mt-2"
            >
              <Link
                className="w-max bg-[#00317D] text-white font-bold py-1.5 px-5 rounded-full text-lg"
                href="/accounts/signup"
              >
                Sign Up
              </Link>
              <Link
                href="/accounts/login"
                className="text-lg font-bold px-5"
              >
                Login
              </Link>
            </div>
            </div>
          </div>

          <div className="hidden md:flex flex-col h-4 -space-y-12 w-2/5	">
            <div className="flex flex-row space-x-4 space-y-24">
              <div className="panel opacity-0 translate-y-6 w-48 h-72 bg-[#D9D9D9] p rounded-3xl" />
              <div className="panel2 opacity-0 -translate-y-6 w-48 h-72 bg-[#D9D9D9] p rounded-3xl" />
            </div>
            <div className="flex flex-row space-x-4 space-y-24">
              <div className="panel opacity-0 translate-y-6 w-48 h-48 bg-gradient-to-b from-[#D9D9D9] to-transparent p rounded-3xl" />
              <div className="panel2 opacity-0 -translate-y-6 w-48 h-52 bg-gradient-to-b from-[#D9D9D9] to-transparent p rounded-3xl" />
            </div>
          </div>
        </div>
        {/* <div className="z-0"> */}
          <div id='plane' className="planee">
            <Image  src={Plane2} width={48} height={48} className=""/>
            {/* <div className="bg-[#00317D] w-4 h-4 rounded-full"/> */}

          </div>

        <div ref={theLandLearns} className="h-svh flex flex-col md:flex-row space-y-4 md:space-y-0 space-x-0 md:space-x-12 justify-center items-center px-6 md:px-12 ">
        <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            {/* <div className="mb-2"> */}
              <Image src={Learn} width={140} height={140} alt="" className="-translate-y-12" />
            {/* </div> */}
            <div className="flex flex-col">
              <h1 className="text-2xl text-zinc-100 font-bold">Learn</h1>
              <p className="text-zinc-100 font-semibold">
                We provide a wide range of learning tools, from doc-styled self
                pace courses, to video content. The choice is yours!
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" target="_blank" className="bg-gray-200 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

          <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            {/* <div className="mb-2 flex items-center "> */}
              <Image src={Freelance} width={140} height={140} alt="" className="-translate-y-12"/>
            {/* </div> */}
            <div className="flex flex-col">
              <h1 className="text-2xl text-zinc-100 font-bold">Freelance</h1>
              <p className="text-zinc-100 font-semibold">
                Think you’ve learned enough to start getting paid? Let’s go! Find
                a gig or job without having to go 3rd party.
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" target="_blank" className="bg-gray-200 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

          <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            <div className="mb-2">
              <Image src={Tools} width={140} height={140} alt="" className="-mt-8 -translate-y-16" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl text-zinc-100 font-bold">Tools</h1>
              <p className="text-zinc-100 font-semibold">
                Looking for tools to help you on your coding journey? 
                Check out our beginner friendly tools to help enhance your creativity.
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" target="_blank" className="bg-gray-200 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

        </div>
        <div ref={(el) => sloganSection = el} className="sloganVideo z-0 bg-cyan-900 h-svh flex justify-center items-center">
            <div className=" flex items-center space-x-12">

                <div className="flex items-center justify-center w-[50rem] h-[30rem] bg-[#D9D9D9] p rounded-xl">

                    <div className="flex flex-col space-y-8 w-5/6 h-4/5 bg-[#E4E4E4] rounded-lg p-2 drop-shadow-lg">
                      <div className="aniVideo -translate-y-4 opacity-0 flex items-center w-full h-12 bg-[#F0F0F0] rounded-full">
                          <div className="px-4 flex space-x-4">
                            <IoSearchSharp className="w-5 h-6" /> <Link href="https://www.nexdev.org/learn/solo" target="_blank" className="font-semibold">https://www.nexdev.org/learn/solo</Link>
                          </div>
                      </div>
                      <div className="flex flex-row space-x-4 w-full h-full">
                        <div className="sololearn -translate-x-8 opacity-0 bg-[#F4F4F4] w-1/4 h-full p-4 rounded-lg">
                            <h1 className="font-medium text-lg">Solo Learn</h1>
                            <div className="flex flex-col space-y-4">
                              <div className="flex flex-col">
                                <p className="text-sm">JavaScript</p>
                                  <ul className="ml-2 text-sm">
                                    <li>Setup</li>
                                    <li>What is JS?</li>
                                    <li>Basic Syntax</li>
                                    <li>Primitives</li>
                                    <li>Variables</li>
                                  </ul>
                              </div>
                            </div>
                        </div>
                        <div className="solodocs translate-x-8 opacity-0 flex flex-col space-y-4 bg-[#F4F4F4] w-4/5 h-full p-4 rounded-lg">
                            <h1 className="font-medium text-lg">JavaScript</h1>
                            <div>
                              <h2 className="text-lg">What is JavaScript?</h2>
                              <p className="text-sm">
                                JavaScript is a scripting or programming language that allows you to implement complex features on web pages 
                                <Link href="https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/What_is_JavaScript"> (MDN Web Docs)</Link>.
                              </p>
                              <p className="ml-1 font-medium">Here's an example:</p>
                              <div className=" bg-zinc-700 text-gray-100 p-1 px-2 rounded-full flex w-max">
                                <pre data-prefix="1"><code>console.log('Hello World!')</code></pre>  
                              </div>
                            </div>
                            <div className="flex flex-col space-y-2 h-full">
                              <div className="chat opacity-0 translate-y-4 bg-sky-400 flex rounded-full w-max px-2 drop-shadow-md"><h1 className="text-white font-semibold">"Woah! This is intimidating..."</h1></div>
                              <div className="chat opacity-0 translate-y-4 bg-sky-400 flex rounded-full w-max px-2 drop-shadow-md"><h1 className="text-white font-semibold">"Let me ask someone for help..."</h1></div>
                            </div>
                        </div>
                      </div>
                    </div>
                </div>
            </div>
        </div>
        <div className="z-10 h-svh grid items-center justify-items-center md:justify-items-start">
            <div className="ml-12 flex items-center justify-center md:w-[65rem] h-[35rem] bg-[#1D3D69] rounded-xl">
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
                    <h1 className="text-xl text-sky-900 font-bold ">Recruiters & Clients</h1>
                    <p className="text-stone-900 font-semibold">
                    Stop scrolling the web searching for the right developer to help you on your project because you’ve found the right place. 
                    Nexus is your last stop in finding skilled and well-trained developers ready for your tasks.
                    </p>
                  </div>
                </div>
                <div className=" md:ml-auto w-[100rem] h-5/6 rounded-xl mt-[14rem] -mr-[30rem] ">
                  {/* <div className=" md:ml-auto w-[100rem] h-5/6 bg-zinc-300 rounded-xl -mr-48 "> */}
                  <Image
                    src={Config}
                    width={400}
                    height='auto'
                    className=""
                  />
                </div>
            </div>
        </div>
        <div className="h-svh grid grid-cols-2 -gap-x-12 p-12 items-center justify-items-center overflow-y-hidden">
          <div className="flex items-center space-x-20">
            <Image src={ChattingPhone} width={400} height={600} alt="Man programming."/>
            <div className="bg-[#D9D9D9] h-[26rem] p-1 w-2 rounded-full flex flex-col space-y-16  ">
              <div className="bg-indigo-700 w-12 h-12 rounded-full -mt-1 -ml-6 "/>
              <div className="bg-[#D9D9D9] w-12 h-12 rounded-full -mt-1 -ml-6 "/>
              <div className="bg-[#D9D9D9] w-12 h-12 rounded-full -mt-1 -ml-6 "/>
              <div className="bg-[#D9D9D9] w-12 h-12 rounded-full -mt -ml-6 "/>

          
            </div>
          </div>
          {/* <div className="bg-[#D9D9D9] h-full w-2 rounded-full">


          </div> */}
          <div className="flex flex-col space-y-6 w-full">
            <div className="flex flex-col w-full">
              <h1 className="font-bold text-xl text-sky-900 mb-2">Community</h1>
              <p className="font-semibold text-sm">
                Unlike other course platforms, we provide communities where you can interact with 
                others which smoothens out the learning process which can get intimidating at times.
              </p>
            </div>

            <div className="flex flex-col w-full">
              <h1 className="font-bold text-xl text-[#396BB7] mb-2">Productivity</h1>
              <p className="font-semibold text-sm">
                An important step to becoming a good developer is learning when to take breaks. 
                Can’t do it on your own? We got you covered. 
                Set break intervals so you can go spend time AFK.
              </p>
            </div>

            <div className="flex flex-col w-full">
              <h1 className="font-bold text-xl text-[#396BB7] mb-2">User safety and positivity</h1>
              <p className="font-semibold text-sm">
                On our platform we value a safe and positive environment which enables growth and an enjoyable learning experience. 
                As a result, we are implementing parental controls policy for kids under the age of 14years old.
              </p>
            </div>

            <div className="flex flex-col w-full">
              <h1 className="font-bold text-xl text-[#396BB7] mb-2">Giving back</h1>
              <p className="font-semibold text-sm">
                It’s important to give back to the community, whether through donations or simply writing courses to share your knowledge. 
                What good is knowledge if you can share it?
              </p>
            </div>
          </div>
        </div>
        <div className="h-svh w-full bg-blue-950 p-6 flex flex-col items-center ">
          <div className="mt-20">
            <h1 className={`${AlergiaWideBold.className} text-4xl font-bold text-white`}>How it works</h1>
          </div>
          <div className={`flex items-center justify-center w-full h-full`}>
            
          <div className="bg-gray-300 w-max h-max z-20 rounded-full p-1"><IoIosArrowDropleft className="w-28 h-12" /></div>
            <div className="flex w-full h-full -space-x-12 items-center justify-center">
              
              <div className="bg-zinc-300 p-2 w-1/6 h-[15rem] rounded-3xl z-0" />
              <div className="bg-zinc-300 p-2 w-2/5 h-3/4 rounded-3xl z-10 drop-shadow-lg" />
              <div className="bg-zinc-300 p-2 w-1/6 h-[15rem] rounded-3xl z-0" />
            </div>
            <div className="bg-gray-300 w-max h-max z-20 rounded-full p-1"><IoIosArrowDropright className="w-28 h-12" /></div>

          </div>
          <div className="flex space-x-4 mb-12">
              <div className="bg-gray-200 rounded-full p-2"/>
              <div className="bg-gray-500 rounded-full p-2"/>
              <div className="bg-gray-500 rounded-full p-2"/>
          </div>
          
        </div>

        <div ref={(el) => theEnd = el} className="endPin h-svh flex flex-col items-center justify-center">
          <h1 className="end opacity-1 translate-y-4 font-bold text-8xl text-[#396BB7] mb-8">If you've reached</h1>
          <h1 className="end2 opacity-0 translate-y-8 font-bold text-8xl text-[#396BB7]">this part then you</h1>
          <h1 className="end2 opacity-0 translate-y-8 font-bold text-8xl text-[#396BB7]">must be <span className="underline">interested</span>.</h1>
          <Link href="/accounts/signup" 
          className="end2 opacity-0 translate-y-6 bg-[#396BB7] mt-4 px-4 py-2 rounded-full font-bold text-lg text-white transition-all ease-in-out duration-150 hover:scale-105 ">Get started today</Link>
        </div>
        {/* <Footer/> */}
      </div>
      {/* </SmoothScroll> */}
      {/* </ReactLenis> */}
    </>
  );
}
