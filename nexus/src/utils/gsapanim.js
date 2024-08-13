<<<<<<< HEAD
=======
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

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
});// no issues with the text here

}
>>>>>>> 7d8b14f13e6b3321f1425fdece02f8cc5d6cec63
