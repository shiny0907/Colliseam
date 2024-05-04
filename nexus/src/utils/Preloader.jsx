'use client'
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from "@gsap/react";
import { CustomEase } from 'gsap/CustomEase';
import { AlergiaWideBold } from '@/utils/fonts/font';

import './Preloader.css';

gsap.registerPlugin(useGSAP, CustomEase);

export default function Preloader() {

  
    
  useGSAP( () => {
    const animateName = gsap.utils.toArray('.ttl');
    const animateSlogan = gsap.utils.toArray('.slogan');
    gsap.timeline().to(animateName, {
      y: -20,
      opacity: 1,
      duration: 0.5,
      stagger: 0.1,
    })
    .to(animateSlogan, {
      y: -20,
      opacity: 1,
    //   duration: 0.4,
      stagger: 1,
    //   ease: "bounce.out",
    })
    .to(animateSlogan, {
        y: 20,
        opacity: 0,
        duration: 0.2,
        stagger: 0.1,
    })
    .to(animateName, {
        y: 20,
        opacity: 0,
        duration: 0.3,
        stagger: 0.1,
    }, "-=0.2")
    
  })

  return (
    <div className={`${AlergiaWideBold.className} preloader flex items-center justify-center`}>
      <div className="texts-container text-4xl flex flex-col justify-center items-center">
        <div className="name text-6xl flex">
            <span className="ttl translate-y-20 opacity-0">N</span>
            <span className="ttl translate-y-20 opacity-0">e</span>
            <span className="ttl translate-y-20 opacity-0">x</span>
            <span className="ttl translate-y-20 opacity-0">u</span>
            <span className="ttl translate-y-20 opacity-0">s</span>
        </div>
        <div className='animation w-full flex space-x-10 mt-18'>
            <span className="slogan translate-y-20 opacity-0">Learn.</span>
            <span className="slogan translate-y-20 opacity-0">Create.</span>
            <span className="slogan translate-y-20 opacity-0">Explore.</span>
        </div>
      </div>
    </div>
  );
}
