"use client";
import { useState } from "react";

import { login } from "@/app/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";

import Link from "next/link";

import Image from "next/image";
import MedalTrophy from "../../../../public/images/accounts-medal.webp";
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogo.svg";

import { FaChevronLeft } from "react-icons/fa";
import Google from "../../../../public/icons/accounts-google.png";
import Github from "../../../../public/icons/accounts-github.png";
import TransitionLink from "@/app/ui/components/TransitionLink";

export default function LoginPage() {
  const [error, setError] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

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
      // If no errors, proceed with login
      await login(formData);
    }
  };

  return (
    <main className="bg-primaryLight overflow-hidden h-screen flex items-center text-black">
      <section className="w-[38%] h-full rounded-r-3xl p-[2vw]">
        <h1 className="text-5xl leading-snug font-bold mb-4 text-primaryDark">
          Login and Resume <br />
          Your Journey!
        </h1>
        <div className="w-[110%] z-50 relative translate-x-12">
          <Image src={MedalTrophy} className="w-full" />
        </div>
      </section>

      <section className="h-full bg-white w-[62%] rounded-l-[2rem] p-[2vw] flex flex-col">
        <nav className="flex items-center justify-between">
          <TransitionLink href="/" customClass="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </TransitionLink>
          <Image src={NexusLogoWebp} width={150} />
        </nav>

        <div className="w-[60%] mx-auto flex-1 flex items-center justify-center flex-col">
          <div className="w-full mb-6">
            <h1 className="font-bold mb-2 text-5xl">Welcome</h1>
            <p className="font-semibold">
              Don't have an account?{" "}
              <TransitionLink href="/accounts/signup" customClass="text-primary">
                Sign Up
              </TransitionLink>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <label className="text-red-500 text-sm font-medium">
                {error.username} {error.password}
              </label>
            )}

            <div className="relative group mb-6 mt-2">
              <label
                htmlFor="email"
                className="absolute top-0 left-5 -translate-y-1/2 px-2 bg-white text-[#1e1e1e50] text-sm font-bold group-focus-within:text-black duration-300"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                className="border border-[#1e1e1e50] rounded-full w-full p-3 pl-4 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>

            <div className="relative group mb-6">
              <label
                htmlFor="password"
                className="absolute top-0 left-5 -translate-y-1/2 px-2 z-50 bg-white text-[#1e1e1e50] text-sm font-bold group-focus-within:text-black duration-300"
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                className="border border-[#1e1e1e50] rounded-full w-full p-3 pl-4 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>

            <button type="submit" className="text-white font-bold justify-center w-full rounded-full bg-primary py-3 cursor-pointer">
              Login
            </button>
          </form>

          <div className="w-full relative flex justify-center my-4">
            <div className="absolute top-1/2 -translate-y-1/2 h-[1px] bg-[#1e1e1e50] w-full"></div>
            <h2 className="z-10 bg-white text-[#1e1e1e50] font-semibold px-5 leading-none">OR</h2>
          </div>

          <article className="flex justify-between w-full text-black text-base font-semibold">
            <button className="border border-[#1e1e1e50] rounded-full w-[47%] py-3 flex items-center justify-center gap-2">
              <Image src={Google} className="w-6" /> Sign In With Google
            </button>
            <button className="border border-[#1e1e1e50] rounded-full w-[47%] py-3 flex items-center justify-center gap-2">
              <Image src={Github} className="w-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
