import React from 'react';
import gsap from 'gsap';
import { useGSAP } from "@gsap/react";
import { CustomEase } from 'gsap/CustomEase';


gsap.registerPlugin(useGSAP, CustomEase);


const tl = gsap.timeline();

export const preloadAnimation = () => {

    tl.from('.counter', {
      textContent: 1,
      duration: 4,
      ease: 'power1.in',
      snap: { textContent: 1 },
      stagger: 1,
    })
    .to('.preloader', {
        height: 0,
        duration: 1,
        ease: "power4.out",
    }, "-=0.3")
    .to('.preloader', {
        opacity: 0,
        duration: 0.5,
    }, "-=0.55")
    .to('.preloader', {
        display: 'none',
    })
}

export const landFirst = () => {
    // const tl = gsap.timeline()
    tl.to('.text', { y: -10, opacity: 1 })
    .to('.landSlogan', { 
        y: -5, 
        opacity: 1, 
        delay: 0.5 
    })
    .to('.landButton', { 
        y: -3, 
        opacity: 1, 
        // delay: 1.1 
    }, "-=0.8")
}

export const landPnls = () => {
    // const tl = gsap.timeline();
    const pnls = gsap.utils.toArray('.panel');
    // pnls.forEach( (pnl) => {
      tl.to(pnls, {
        translateY: -6,
        opacity: 1,
        duration: 1
      }, "-=1.5")
    // }, "-=3") 
} 

export const landPnls2 = () => {
    // const tl = gsap.timeline();
    const pnls = gsap.utils.toArray('.panel2');
    // pnls.forEach( (pnl) => {
      tl.to(pnls, {
        translateY: 6,
        opacity: 1,
        duration: 1
      }, "-=1.5")
    // }) 
}