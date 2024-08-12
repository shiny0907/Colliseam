import gsap from "gsap";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';


export const animatePageIn = () => {
  const bannerOne = document.getElementById("transitionCover");
  const logo = document.querySelector("#transitionCover img");

  if (bannerOne) {
    const tl = gsap.timeline();

    tl.set(bannerOne, {
      yPercent: 0,
    }).to(bannerOne, {
      yPercent: 100,
      ease: "cubic-bezier(0.5, 0, 0.1, 1)",
    });
  }
};

export const animatePageOut = (href: string, router: AppRouterInstance) => {
  const bannerOne = document.getElementById("transitionCover");

  if (bannerOne) {
    const tl = gsap.timeline();

    tl.set(bannerOne, {
      yPercent: -100,
    }).to(bannerOne, {
      yPercent: 0,
      ease: "cubic-bezier(0.5, 0, 0.1, 1)",
      onComplete: () => {
        router.push(href);
      },
    });
  }
};

export const FillingText = () => {

  gsap.registerPlugin(ScrollTrigger);

const textElements = gsap.utils.toArray('.FillHeading');

textElements.forEach(text => {
gsap.to(text, {
  backgroundSize: '100%',
  ease: 'none',
  scrollTrigger: {
    trigger: text,
    start: 'center 80%',
    end: 'center 20%',
    scrub: true,
  },
});
});
}
