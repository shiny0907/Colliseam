"use client";
import Link from "next/link";
import Image from "next/image";
import Learn from "../.././public/landing-images/canvas.webp";
import Freelance from '../.././public/landing-images/resume.webp'
import Tools from "../.././public/landing-images/target.webp";
import ChattingPhone from "../.././public/landing-images/chatting.webp"
import Config from "../.././public/landing-images/systemconfig.webp";

import DataPrivacy from "../.././public/landing-images/data_privacy_and_security_on_laptop_1x.webp";
import GiftsInABag from "../.././public/landing-images/gifts_in_a_bag_and_boxes_1x.webp";
import MedalAndTrophy from "../.././public/landing-images/medal_and_trophy_awarded_for_success_1x.webp";
import TimeManagement from "../.././public/landing-images/time_management_1x.webp";

import gsap from "gsap"; // GSAP

import { Analytics } from "@vercel/analytics/react";
import { useRef, useEffect, useCallback } from "react";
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
import {AlbulaRegular} from '@/utils/fonts/font'
import {AlbulaPro} from '@/utils/fonts/font'

import Preloader from '@/utils/Preloader'
import {landFirst} from '@/utils/animations/loadIn'
import {landPnls} from '@/utils/animations/loadIn'
import {landPnls2} from '@/utils/animations/loadIn'

import useEmblaCarousel from 'embla-carousel-react'

import '@/app/ui/Carousel.css'

// Icons: https://icons8.com/icons
// Helpful: https://angrytools.com/gradient/
// https://webdevresources.info/
// https://unicode.org/emoji/charts/full-emoji-list.html

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP, MotionPathPlugin, CustomEase);
}

export default function Home() {
  useEffect( () => {
    landFirst();
    landPnls();
    landPnls2();
  })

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

  useGSAP( () => {
    gsap.to('.prplinfo', {
      scrollTrigger: {
        trigger: '.prplinfo',
        start: 'top top',
        end: '+=850',
        scrub: true,
        pinSpacing: true,
        pin: true,
      }
    })
  
  })



  useGSAP( () => {
    gsap.to('.purpleball', {
      translateY: 335,
      scrollTrigger: {
        trigger: '.purpleball',
        start: 'top -=100',
        end: '+=250',
        pinSpacer: true,
        // pin: true,
        scrub: true
      },
      ease: "sine.inOut",
    })
  
  })


  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false })
  const scrollPrev = useCallback(() => {
    if (emblaApi) 
      emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {    
    if (emblaApi) 
      emblaApi.scrollNext()  
  }, [emblaApi])
  useEffect(() => {    
    if (emblaApi) {      
      console.log(emblaApi.slideNodes()) // Access API    
    }  
  }, [emblaApi])


  return (
    <>
      <Analytics />
      <Preloader />
      <div className="bg-[#E2E7EB] flex flex-col  ">
        <div className={`${AlergiaWideBold.className} h-svh flex justify-center flex-row mt-12 z-10`}>
          <div className="flex flex-col justify-center items-center p-12 w-full -mt-40 md:w-3/5">
            <div className="space-y-5">
              <h1 className={`text opacity-0 translate-y-10 text-[3.5rem] leading-[5.5rem] text-[#1E1E1E]`}>
                A home for <br></br><span className="text-[#12315B]">developers,</span>{" "}
                market<br></br> for <span className="text-[#12315B]">recruiters</span>
              </h1>
              <p className="landSlogan opacity-0 translate-y-5  text-[#346D99] text-[1.75rem]">
                Learn. Create. Explore.
              </p>
              <div className="landButton opacity-0 translate-y-5 flex items-center">
                <Link
                  className={`${AlbulaPro.className} w-max bg-[#12315B] text-white py-2 px-4 rounded-full mt-4 text-base`}
                  href="/accounts/signup">
                  Sign Up
                </Link>
                <Link
                  href="/accounts/login"
                  className={`${AlbulaPro.className} text-base mt-4 px-4`}
                >
                  Login
                </Link>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex flex-col h-max -space-y-12 mt-11 w-max -translate-y-12">
              <div className="flex flex-row space-x-8 space-y-20 ">
                <div className="panel flex items-center justify-center opacity-0 translate-y-6 w-52 h-72 bg-[#12315B] rounded-3xl relative ">
                  <Image src={TimeManagement} width={225} height={'auto'} className='absolute z-20' style={{width: 'auto', height: 'auto', maxWidth: 'none', maxHeight: 'none'}} />
                </div>
                <div className="panel2 flex items-center justify-center opacity-0 -translate-y-6 w-52 h-72 bg-[#12315B] rounded-3xl relative ">
                  <Image src={GiftsInABag} width={225} height={'auto'} className='absolute z-20' style={{width: 'auto', height: 'auto', maxWidth: 'none', maxHeight: 'none'}}/>
                </div>
              </div>
              <div className="flex flex-row space-x-8 space-y-20">
                <div className="panel relative flex items-center justify-center opacity-0 translate-y-6 w-52 h-72 bg-[#12315B] rounded-3xl z-10">
                  <Image src={DataPrivacy} width={225} height={'auto'} className='absolute z-20' style={{width: 'auto', height: 'auto', maxWidth: 'none', maxHeight: 'none'}}/>
                </div>
                <div className="panel2 relative flex items-center justify-center opacity-0 -translate-y-6 w-52 h-72 bg-[#12315B] rounded-3xl z-10">
                  <Image src={MedalAndTrophy} width={225} height={'auto'} className='absolute z-20' style={{width: 'auto', height: 'auto', maxWidth: 'none', maxHeight: 'none'}}/>
                </div>
              </div>
          </div>  

        </div>

        <div ref={theLandLearns} className="h-svh flex flex-col md:flex-row space-y-4 md:space-y-0 space-x-0 md:space-x-12 justify-center items-center px-6 md:px-12 ">
        <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            {/* <div className="mb-2"> */}
              <Image src={Learn} width={150} height={150} alt="" className="-translate-y-20" />
            {/* </div> */}
            <div className="flex flex-col -mt-12">
              <h1 className={`${AlergiaWideBold.className} text-2xl text-zinc-100 font-bold`}>Learn</h1>
              <p
              className={`${AlbulaRegular.className} text-sm text-zinc-100 font-semibold`}>
                We provide a wide range of learning tools, from doc-styled self
                pace courses, to video content. The choice is yours!
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" className=" bg-sky-300 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

          <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            {/* <div className="mb-2 flex items-center "> */}
              <Image src={Freelance} width={140} height={140} alt="" className="-translate-y-20"/>
            {/* </div> */}
            <div className="flex flex-col -mt-8">
              <h1 className={`${AlergiaWideBold.className} text-2xl text-zinc-100 font-bold`}>Freelance</h1>
              <p className={`${AlbulaRegular.className} text-sm text-zinc-100 font-semibold`}>
                Think you’ve learned enough to start getting paid? Let’s go! Find
                a gig or job without having to go 3rd party.
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" className="bg-sky-300 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

          <div className="landTexts bg-[#1D3D69] rounded-3xl w-full md:w-1/4 md:h-3/5 -translate-x-80 opacity-0 flex flex-col p-8 justify-center items-center text-center">
            <div className="mb-2">
              <Image src={Tools} width={140} height={140} alt="" className="-mt-8 -translate-y-16" />
            </div>
            <div className="flex flex-col -mt-10">
              <h1 className={`${AlergiaWideBold.className} text-2xl text-zinc-100 font-bold`}>Tools</h1>
              <p className={`${AlbulaRegular.className} text-sm text-zinc-100 font-semibold`}>
                Looking for tools to help you on your coding journey? 
                Check out our beginner friendly tools to help enhance your creativity.
              </p>
            </div>
            <Link href="https://www.nexdev.org/learn" className="bg-sky-300 text-stone-900 rounded-full px-4 py-2 mt-4 font-semibold">Learn more</Link>
          </div>

        </div>
        <div ref={(el) => sloganSection = el} className="sloganVideo z-0 bg-[#12315B] h-svh flex justify-center items-center">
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
        <div className=" h-svh grid items-center justify-items-center md:justify-items-start">
            <div className="ml-16 flex items-center justify-center md:w-[55rem] h-[35rem] bg-[#12315B] rounded-3xl">
                <div className="flex flex-col justify-center space-y-6 h-full p-12 text-[#E2E7EB]">
                  <div className="w-3/4 px-2">
                    <h1 className={`${AlergiaWideBold.className} text-3xl font-bold drop-shadow-lg`}>A home for developers, market for recruiters</h1>
                  </div>
                  <div className="bg-[#346D99] rounded-3xl flex flex-col justify-center w-4/5 h-1/3 p-6">
                    <h1 className={`${AlergiaWideBold.className} text-xl font-bold `}>Developers</h1>
                    <p className={`${AlbulaRegular.className} font-semibold text-wrap text-sm`}>
                      Whether you’re a junior or senior level developer, what we offer is only restricted to your imagination. 
                      Think you know it all? Teach it to the community, and become a creator.
                    </p>
                  </div>

                  <div className="bg-[#346D99] rounded-3xl flex flex-col justify-center w-4/5 h-1/3 p-6">
                    <h1 className={`${AlergiaWideBold.className} text-xl font-bold `}>Recruiters & Clients</h1>
                    <p className={`${AlbulaRegular.className} font-semibold text-wrap text-sm`}>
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
        <div className="prplinfo h-svh grid grid-cols-2 -gap-x-12 p-12 items-center justify-items-center overflow-y-hidden">
          <div className="flex items-center space-x-20">
            <Image src={ChattingPhone} width={400} height={600} alt="Man programming."/>
            <div className="bg-[#D9D9D9] h-[26rem] p-1 w-2 rounded-full flex flex-col space-y-16  ">
            
              <div className="purpleball bg-indigo-700 w-12 h-12 rounded-full -mt-1 -ml-6 "/>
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
        <div className="h-svh w-full bg-[#12315B] p-6 flex flex-col items-center ">
          <div className="mt-20">
            <h1 className={`${AlergiaWideBold.className} text-4xl font-bold text-white mb-4`}>How it works</h1>
          </div>
          <div className={`flex items-center justify-center md:w-auto p-4 md:h-full w-full h-full rounded-3xl bg-[#D9D9D9] `}>

            <div className="embla text-xl w-auto h-5/6 font-bold flex flex-col space-y-12 justify-center items-center">  
              <div className="embla__viewport h-1/2 flex items-center justify-center" ref={emblaRef}>    
                <div className="embla__container h-full w-full bg-[#D9D9D9]">      
                  <div className="embla__slide bg-[#90c9ff] w-[10rem] h-full p-4">Slide 1</div>      
                  <div className="embla__slide bg-[#90c9ff] w-[10rem] h-full p-4">Slide 2</div>      
                  <div className="embla__slide bg-[#90c9ff] w-[10rem] h-full p-4">Slide 3</div>    
                </div>  
              </div>  
              <div className="flex space-x-12 ">
                <button className="embla__prev text-sm px-4 py-2 text-stone-900 bg-sky-400 rounded-full" onClick={scrollPrev}>Prev</button>
                <button className="embla__next text-sm px-4 py-2 text-stone-900 bg-sky-400 rounded-full" onClick={scrollNext}>Next</button>
              </div>
            </div>
           
          </div>
          
        </div>
        <div className=" h-svh grid grid-cols-3">

          <div className="w-full h-full flex flex-col space-y-20 space-x-20 justify-center items-center">
            <div className="bg-[#D9D9D9] w-1/3 h-1/5 p-2 rounded-3xl"/>
            <div className="bg-[#D9D9D9] w-1/3 h-1/5 p-2 rounded-3xl"/>
          </div>

          <div className="w-full h-full flex flex-col space-y-8 justify-center items-center">
            <div className="bg-[#D9D9D9] w-3/4 h-1/3 p-2 rounded-3xl"/>
            <div className="">
              <h1 className={`${AlergiaWideBold.className} text-[#12315B] text-5xl font-bold "`}>Features</h1>
            </div>
            <div className={`${AlbulaPro.className} flex justify-evenly w-4/5 text-center text-[#1E1E1E] text-sm `}>
              <p>
                Nexus offers a wide range of features to not only help you become a better developer, 
                but to also network and find your place in the community.
              </p>
            </div>
          </div>

          <div className="w-full h-full flex flex-col space-y-20 -space-x-20 justify-center items-center">
            <div className="bg-[#D9D9D9] w-1/3 h-1/5 p-2 rounded-3xl"/>
            <div className="bg-[#D9D9D9] w-1/3 h-1/5 p-2 rounded-3xl"/>
          </div>
        </div>

        <div className="h-svh bg-[#12315B]">

          <div className="w-full h-full flex items-center justify-center">
            <div className="absolute mr-36">
              <h1 className={`${AlergiaWideBold.className} leading-[3.5rem] text-4xl font-bold text-[#E2E7EB]`}>
                Let's Make <br/> Something Happen.
              </h1>
              <div className="w-1/2 translate-y-5 ">
                <p className={`${AlbulaPro.className} text-sm font-bold text-[#E2E7EB]`}>
                  Get started with Nexus today and start your journey to becoming a better developer.
                </p>
                <Link href="/accounts/signup" className={`${AlbulaPro.className} text-sm font-bold bg-sky-300 px-4 py-2 text-stone-900 translate-y-12 rounded-full
                  transition-all duration-200 ease-in-out hover:scale-105 hover:cursor-pointer hover:bg-sky-400
                `}>Sign Up</Link>
              </div>
            </div>
            <div className={`bg-[#D9D9D9] w-[20rem] h-[20rem] ml-48 rounded-full`}>
              <div className={`bg-[#E2E7EB] w-[5rem] h-[5rem] transition-all duration-200 ease-in-out hover:scale-125 hover:cursor-pointer rounded-full flex items-center justify-center left-3/4 top-3/4 bottom-full`}>
                <Link href="/contact" className={`${AlbulaPro.className} text-xs text-center font-bold`}>CONTACT US</Link>
              </div>
            </div>
          </div>

        </div>

        
      </div>
    </>
  );
}
