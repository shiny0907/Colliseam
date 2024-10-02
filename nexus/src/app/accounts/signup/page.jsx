"use client";
import { useState, useRef, useEffect } from "react";

import { signup } from "@/app/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";
import Link from "next/link";

import Image from "next/image";
import NexusLogoWebp from "../../../../public/nexusbrand/newLogo.png";

import Google from "../../../../public/icons/accounts-google.png";
import { FaGithub, FaChevronLeft } from "react-icons/fa";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";

const Label = ({ htmlFor, children }) => {
  return (
    <label
      htmlFor={htmlFor}
      className="absolute left-5 top-0 z-10 -translate-y-1/2 bg-black px-2 text-sm font-bold text-[#ffffffbb] duration-300 group-focus-within:text-white"
    >
      {children}
    </label>
  );
};

export default function SignUpPage() {
  const [error, setError] = useState({
    email: "",
    password: "",
    username: "",
    name: "",
    all: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false); // Added state to track if the sign up process is ongoing

  function containsNumbersAndUppercase(str) {
    let containsNumber = false;
    let containsUppercase = false;

    for (let i = 0; i < str.length; i++) {
      if (!isNaN(str[i]) && str[i] !== " ") {
        containsNumber = true;
      }
      if (str[i] === str[i].toUpperCase() && isNaN(str[i])) {
        containsUppercase = true;
      }
      if (containsNumber && containsUppercase) {
        return true;
      }
    }
    return false;
  }

  function isValidUsername(str) {
    const usernamePattern = /^[a-zA-Z0-9]{1,12}$/; // Only letters and numbers, no spaces, max 12 characters
    return usernamePattern.test(str);
  }

  const handleSubmitStep1 = async (event) => {
    event.preventDefault();
    console.log('Submit button clicked')
    setIsSigningUp(true); // Set isSigningUp to true when the sign up process starts

    const formData = new FormData(event.target);
    const email = formData.get("email");
    const password = formData.get("password");
    // const username = formData.get('username');
    // const name = formData.get('name');

    let validationErrors = {
      email: "",
      password: "",
      // username: '',
      // name: '',
      all: "",
    };

    // if (username === '') {
    //   validationErrors.username = 'Please fill in this field.';
    // } else if (!isValidUsername(username)) {
    //   validationErrors.username = 'Username must be 1-12 characters long and contain no symbols or spaces.';
    // } else if (username.length < 5) {
    //   validationErrors.username = 'Username must be at least 5 characters long.';
    // }

    const accExists = async () => {
      const exists = await accountExists(email);
      if (exists === true) {
        validationErrors.email = "Account with this email already exists.";
        return true;
      } else {
        return false;
      }
    };

    if (email === "") {
      validationErrors.email = "Please fill in this field.";
    } else if (!email.includes("@")) {
      validationErrors.email = "Please enter a valid email.";
    } else if ((await accExists()) === true) {
      console.log("Account with this email already exists.");
      validationErrors.email = "Account with this email already exists.";
    }

    if (password === "") {
      validationErrors.password = "Please fill in this field.";
    } else if (password.length < 6) {
      validationErrors.password = "Password must be at least 6 characters long.";
    } else if (!containsNumbersAndUppercase(password)) {
      validationErrors.password = "Password must contain at least 1 number and 1 uppercase letter.";
    }

    setError(validationErrors);

    if (validationErrors.email === "" && validationErrors.password === "" && validationErrors.all === "") {
      // If no errors, proceed with signup
      await signup(formData);
    } else {
      setIsSigningUp(false); // If there are errors, set isSigningUp back to false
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
          <h1 className="font-fira font-extraBold relative z-10 mb-4 text-6xl leading-snug text-black">
            Sign Up and <br /> Get Started!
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
            {/* <FaChevronLeft />*/} <svg width="16" height="16" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg> Back 
          </Link>
          <Image src={NexusLogoWebp} width={150} />
        </nav>

        <div className="mx-auto w-[60%]">
          <div className="mb-10 w-full font-semibold">
            <h1 className="font-fira mb-2 text-5xl font-bold">Join Us</h1>
            <p className="opacity-90">
              Already have an account?{" "}
              <Link href="/accounts/login" className="text-primary">
                Login
              </Link>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmitStep1}>
            {error && (
              <label className="text-sm font-medium text-red-500">
                {error.email}
              </label>
            )}

            <div className="group relative mb-6 mt-2">
              <input
                placeholder="Email"
                type="email"
                name="email"
                className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 autofill:text-white focus:border-white/50"
                onChange={() => setError({ ...error, email: "" })}
              />
            </div>

            <div className="group relative mb-6">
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
                  className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 autofill:text-white focus:border-white/50"
                  onChange={() => setError({ ...error, password: "" })}
                />
                {error && (
                  <label className="text-sm font-medium text-red-500 mt-4">
                    {error.password}
                  </label>
                )}
              </div>
            </div>

            <button type="submit" className={`w-full cursor-pointer justify-center rounded-full bg-primary py-2.5 font-semibold hover:bg-[#2D4FFF]`} disabled={isSigningUp}>
              {isSigningUp ? "Signing Up..." : "Sign Up"}
            </button>
          </form>

          <div className="relative my-6 flex w-full justify-center">
            <div className="absolute top-1/2 h-[1px] w-full -translate-y-1/2 bg-white/25"></div>
            <h2 className="font-fira z-10 bg-black px-5 text-base font-semibold leading-none text-white/50">OR</h2>
          </div>

          <article className="flex w-full justify-between text-base font-semibold">
            <button className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 px-2 py-2.5">
              <Image src={Google} className="size-6" /> Sign In With Google
            </button>
            <button className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 px-4 py-2.5">
              <FaGithub className="size-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
