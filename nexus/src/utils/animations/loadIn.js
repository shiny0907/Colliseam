import React from 'react';
import gsap from 'gsap';
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);


const tl = gsap.timeline();

export const preloadAnimation = () => {
    const animateName = gsap.utils.toArray('.ttl');
    const animateSlogan = gsap.utils.toArray('.slogan');
    tl.to(animateName, {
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
        duration: 0.5,
        stagger: 0.1,
    }, "-=0.3")
    .to('.network', {
        opacity: 0,
        scale: 0,
        duration: 0.5,
    })
    .to('.preloader', {
        height: 0,
        duration: 1,
        ease: "power4.out",
    }, "-=0.3")
    .to('.preloader', {
        
    })
    .to('.preloader', {
        opacity: 0,
        display: 'none',
        duration: 0.1,
    }, '-=0.8')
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
      }, "-=1.8")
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
      }, "-=1.8")
    // }) 
}