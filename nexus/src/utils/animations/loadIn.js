import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(useGSAP, CustomEase);

const tl = gsap.timeline();

export const preloadAnimation = () => {
  tl.to(".counter", {
    translateY: 10,
  });
  tl.from(".counter", {
    textContent: 1,
    duration: 4,
    ease: "power1.in",
    snap: { textContent: 1 },
    stagger: 1,
  })
    .to(
      ".preloader",
      {
        height: 0,
        duration: 1,
        ease: "power4.out",
      },
      "-=0.3",
    )
    .to(
      ".preloader",
      {
        opacity: 0,
        duration: 0.5,
      },
      "-=0.55",
    )
    .to(".preloader", {
      display: "none",
    });
};
