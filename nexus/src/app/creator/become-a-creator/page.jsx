'use client'
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, useGSAP, MotionPathPlugin, CustomEase);
  }

export default function BecomeCreator() {

    useGSAP( () => {
        const starter = gsap.utils.toArray('.start')
        starter.forEach( (start) => {
            gsap.to('.start', {
                translateY: -10,
                opacity: 1,
                stagger: 0.1,
            })
        })
    })

    return(
        <div className="bg-[#E2E7EB] flex flex-col  ">
            <div className="h-svh flex flex-row justify-center mt-48">
                <div className="flex space-x-4 text-[#1E1E1E]  text-6xl">
                    <h1 className='start font-bold opacity-0 translate-y-10'> So... </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10'> you </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10'> want </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10'> to </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10 text-[#00317D]'> become </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10'> a </h1>
                    <h1 className='start font-bold opacity-0 translate-y-10 text-[#00317D]'> creator </h1>
                </div>
            </div>


        </div>
    )
}