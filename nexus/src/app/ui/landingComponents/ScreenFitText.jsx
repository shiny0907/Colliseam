"use client";
// The big Colliseam wordmark at the bottom of the page: as wide as the footer's content at any screen size, with its
// lower third cut off by the end of the page.
import { useEffect, useRef } from "react";

export const ScreenFitText = () => {
  const box = useRef(null);
  const text = useRef(null);

  useEffect(() => {
    const fit = () => {
      if (!box.current || !text.current) return;
      text.current.style.fontSize = "100px";
      const size = (100 * box.current.clientWidth) / text.current.offsetWidth;
      text.current.style.fontSize = size + "px";
      // Room on top for the round letters, which reach a little above the flat ones. Capitals are 0.73 of the size, so
      // half of it shows two thirds of them.
      box.current.style.paddingTop = size * 0.03 + "px";
      box.current.style.height = size * 0.53 + "px";
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="mt-10 h-[9vw] overflow-hidden md:mt-16">
      <span ref={text} className="inline-block select-none whitespace-nowrap align-top text-[16vw] font-bold uppercase leading-[0.73] tracking-[-0.035em] text-white/25">
        Colliseam
      </span>
    </div>
  );
};
