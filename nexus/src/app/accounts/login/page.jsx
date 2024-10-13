"use client";
import { useState, useRef, useEffect } from "react";

import { login } from "@/app/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";
import Link from "next/link";

import Image from "next/image";
import NexusLogoWebp from "../../../../public/nexusbrand/newLogo.png";

import Google from "../../../../public/icons/accounts-google.png";
import { FaGithub, FaChevronLeft } from "react-icons/fa";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";

export default function LoginPage() {
  const [error, setError] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false); // State to track if the login process is ongoing

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoggingIn(true); // Disable login button

    const formData = new FormData(event.target);
    const email = formData.get("email");
    const password = formData.get("password");

    let validationErrors = {
      email: "",
      password: "",
    };

    const accExists = async () => {
      const exists = await accountExists(email);
      if (exists === true) {
        return true;
      } else {
        return false;
      }
    };

    if (email === "") {
      validationErrors.email = "Please fill in this field.";
    } else if ((await accExists()) === false) {
      validationErrors.email = "Account does not exist.";
    }

    if (password === "") {
      validationErrors.password = "Please fill in this field.";
    }

    let afterLogin = await login(formData);

    if (afterLogin !== undefined) {
      validationErrors.password = "Password is incorrect. Please try again.";
    }

    setError(validationErrors);

    if (validationErrors.email === "" && validationErrors.password === "") {
      await login(formData);
    } else {
      setIsLoggingIn(false); // Re-enable login button if there's an error
    }
  };

  // Gradient Stuff
  const interBubbleRef = useRef(null);

  useEffect(() => {
    const interBubble = interBubbleRef.current;
    if (!interBubble) return;

    let curX = 0;
    let curY = 0;
    let tgX = 0;
    let tgY = 0;

    function move() {
      curX += (tgX - curX) / 20;
      curY += (tgY - curY) / 20;
      if (interBubble) interBubble.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
      requestAnimationFrame(move);
    }

    const handleMouseMove = (event) => {
      tgX = event.clientX;
      tgY = event.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove);

    move();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <main className="flex h-screen overflow-hidden text-white">
      <section className="h-full w-[42%] p-[1vw]">
        <article className="gradient-bg h-full overflow-hidden rounded-3xl p-[2vw]">
          <h1 className="font-head font-extraBold relative z-10 mb-4 text-6xl leading-snug text-black">
            Login and Resume <br />
            Your Journey!
          </h1>
          <svg xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="goo">
                <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
                <feBlend in="SourceGraphic" in2="goo" />
              </filter>
            </defs>
          </svg>
          <div className="gradients-container">
            <div className="g1"></div>
            <div className="g2"></div>
            <div className="g3"></div>
            <div className="g4"></div>
            <div className="g5"></div>
            <div className="interactive" ref={interBubbleRef}></div>
          </div>
        </article>
      </section>

      <section className="relative flex h-full flex-1 items-center justify-center bg-black">
        <nav className="absolute left-0 top-0 flex w-full items-center justify-between p-[2vw]">
          <Link href="/" className="flex items-center gap-2 font-bold">
            {/* <FaChevronLeft />*/}
            <svg width="16" height="16" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white">
              <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>{" "}
            Back
          </Link>
          <Image src={NexusLogoWebp} width={150} alt="Nexus Logo" />
        </nav>

        <div className="mx-auto w-[60%]">
          <div className="mb-10 w-full font-semibold">
            <h1 className="font-head mb-2 text-5xl font-bold">Welcome</h1>
            <p className="opacity-90">
              Don't have an account?{" "}
              <Link href="/accounts/signup" className="text-primary">
                Sign Up
              </Link>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <label className="text-sm font-medium text-red-500">
                {error.username} {error.password}
              </label>
            )}

            <div className="group relative mb-6">
              <input
                placeholder="Email"
                type="email"
                name="email"
                className="w-full rounded-full border border-blackLight bg-blackLight px-5.1 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
              />
            </div>

            <div className="group mb-4">
              <div className="relative">
                <IoEyeOutline
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`${showPassword ? "" : "pointer-events-none opacity-0"} absolute right-4 top-1/2 size-8 -translate-y-1/2 cursor-pointer p-[.3rem] duration-300`}
                />
                <IoEyeOffOutline
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`${showPassword ? "pointer-events-none opacity-0" : ""} absolute right-4 top-1/2 size-8 -translate-y-1/2 cursor-pointer p-[.3rem] duration-300`}
                />
                <input
                  placeholder="Password"
                  type={`${showPassword ? "text" : "password"}`}
                  name="password"
                  className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
                />
              </div>
              <button className="w-full text-right text-xs text-primary">Forgot Password?</button>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer justify-center rounded-full bg-primary py-2.5 font-semibold hover:bg-primaryHover"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Logging In..." : "Login"}
            </button>
          </form>

          <div className="relative my-6 flex w-full justify-center">
            <div className="absolute top-1/2 h-[1px] w-full -translate-y-1/2 bg-white/25"></div>
            <h1 className="font-head z-10 bg-black px-5 text-base font-semibold leading-none text-white/50">OR</h1>
          </div>

          <article className="flex w-full justify-between text-base font-semibold">
            <button className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5">
              <Image src={Google} className="size-6" /> Sign In With Google
            </button>
            <button className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5">
              <FaGithub className="size-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
