import Link from "next/link";
import { BiArrowBack } from "react-icons/bi";
import SpecialButton from "./SpecialButton";

import floating1 from "../../../../../public/images/floating1.png";
import floating2 from "../../../../../public/images/floating2.png";
import floating3 from "../../../../../public/images/floating3.png";
import floating4 from "../../../../../public/images/floating4.png";
import floating5 from "../../../../../public/images/floating5.png";
import floating6 from "../../../../../public/images/floating3.png";
import floating7 from "../../../../../public/images/floating2.png";
import floating8 from "../../../../../public/images/floating1.png";
import { useRef, useEffect } from "react";
import Image from "next/image";

import gsap from "gsap";

const HeroText = () => {
  const plane1 = useRef(null);
  const plane2 = useRef(null);
  const plane3 = useRef(null);

  let requestAnimationFrameId = null;

  let xForce = 0;
  let yForce = 0;

  const easing = 0.08;
  const speed = 0.01;

  const manageMouseMove = (e) => {
    const { movementX, movementY } = e;

    xForce += movementX * speed;
    yForce += movementY * speed;

    if (requestAnimationFrameId == null) {
      requestAnimationFrameId = requestAnimationFrame(animate);
    }
  };

  const lerp = (start, target, amount) => start * (1 - amount) + target * amount;

  const animate = () => {
    xForce = lerp(xForce, 0, easing);
    yForce = lerp(yForce, 0, easing);

    gsap.set(plane1.current, { x: `+=${xForce}`, y: `+=${yForce}` });
    gsap.set(plane2.current, { x: `+=${xForce * 0.5}`, y: `+=${yForce * 0.5}` });
    gsap.set(plane3.current, { x: `+=${xForce * 0.25}`, y: `+=${yForce * 0.25}` });

    if (Math.abs(xForce) < 0.01) xForce = 0;
    if (Math.abs(yForce) < 0.01) yForce = 0;

    if (xForce != 0 || yForce != 0) {
      requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestAnimationFrameId);
      requestAnimationFrameId = null;
    }
  };

  useEffect(() => {
    const handleMouseMove = (e) => manageMouseMove(e);

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (requestAnimationFrameId) cancelAnimationFrame(requestAnimationFrameId);
    };
  }, []);

  return (
    <header className="relative flex min-h-[90vh] select-none items-center justify-center">
      <div className="plane" ref={plane1}>
        <Image src={floating1} alt="image" width={300} />
        <Image src={floating2} alt="image" width={300} />
      </div>

      <div className="plane" ref={plane2}>
        <Image src={floating4} alt="image" width={250} />
        <Image src={floating5} alt="image" width={200} />
        <Image src={floating6} alt="image" width={225} />
      </div>

      <div className="plane" ref={plane3}>
        <Image src={floating7} alt="image" width={150} />
        <Image src={floating8} alt="image" width={200} />
      </div>

      <div className="relative mt-24 flex w-[60%] flex-col items-center text-center">
        <h1 className="font-head whitespace-nowrap text-5xl font-extrabold leading-tight xl:text-6xl 2xl:text-7xl 3xl:text-8xl">
          A Place Where<span className="gra-blueToCyan"> Developers</span>
          <br /> and <span className="gra-blueToCyan">Designers</span> Unite
        </h1>
        <p className="my-10 text-lg font-semibold text-white/75 xl:text-xl 2xl:text-2xl 3xl:text-4xl">
          Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
        </p>
        <Link href="/login" className="pointer-events-auto">
          <SpecialButton>
            Get Started <BiArrowBack className="size-4 rotate-180 stroke-1" />
          </SpecialButton>
        </Link>
      </div>
    </header>
  );
};

export default HeroText;
