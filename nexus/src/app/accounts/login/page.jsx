"use client";
import { useState } from "react";

import { login } from "@/app/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";
import TransitionLink from "@/app/ui/components/TransitionLink";

import Image from "next/image";
import MedalTrophy from "../../../../public/images/accounts-medal.webp";
import NexusLogoWebp from "../../../../public/nexusbrand/newLogo.png";

import Google from "../../../../public/icons/accounts-google.png";
import { FaGithub } from "react-icons/fa";
import { FaChevronLeft } from "react-icons/fa";

const Label = ({ htmlFor, children }) => {
  return (
    <label
      htmlFor={htmlFor}
      className="absolute top-0 left-5 -translate-y-1/2 px-2 bg-black text-sm font-bold group-focus-within:text-white text-[#ffffffbb] duration-300"
    >
      {children}
    </label>
  );
};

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
      await login(formData);
    }
  };

  return (
    <main className="bg-blackLight h-screen flex text-white">
      <section className="w-[38%] h-full p-[2vw]">
        <h1 className="font-fira font-extraBold text-5xl leading-snug mb-4">
          Login and Resume <br />
          Your Journey!
        </h1>
        <div className="w-[110%] z-50 relative translate-x-12">
          <Image src={MedalTrophy} className="w-full" alt="Medal_Trophy" />
        </div>
      </section>

      <section className="h-full bg-black w-[62%] rounded-l-3xl relative flex items-center justify-center">
        <nav className="flex items-center justify-between absolute top-0 left-0 w-full p-[2vw]">
          <TransitionLink href="/" customClass="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </TransitionLink>
          <Image src={NexusLogoWebp} width={150} alt="Nexus Logo" />
        </nav>

        <div className="w-[60%] mx-auto">
          <div className="w-full mb-10 font-semibold">
            <h1 className="font-bold mb-2 text-5xl font-fira">Welcome</h1>
            <p className="opacity-90">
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

            <div className="relative group mb-6">
              <Label htmlFor="email">Email</Label>
              <input
                type="email"
                name="email"
                className="border border-blackLight rounded-full w-full py-4 px-5 outline-none bg-transparent focus:border-gray2 duration-300"
              />
            </div>

            <div className="relative group mb-6">
              <Label htmlFor="password">Password</Label>
              <input
                type="password"
                name="password"
                className="border border-blackLight rounded-full w-full py-4 px-5 outline-none bg-transparent focus:border-gray2 duration-300"
              />
            </div>

            <button type="submit" className="font-bold justify-center w-full rounded-full bg-primary py-3 cursor-pointer">
              Login
            </button>
          </form>

          <div className="w-full relative flex justify-center my-6">
            <div className="absolute top-1/2 -translate-y-1/2 h-[1px] bg-blackLight w-full"></div>
            <h2 className="font-fira z-10 bg-black text-[#ffffffaa] font-semibold px-5 leading-none">OR</h2>
          </div>

          <article className="flex justify-evenly w-full text-base font-semibold">
            <button className="border border-blackLight rounded-full py-3 px-5 flex items-center justify-center gap-3">
              <Image src={Google} className="size-6" alt="Sign in With Google" /> Sign In With Google
            </button>
            <button className="border border-blackLight rounded-full py-3 px-5 flex items-center justify-center gap-3">
              <FaGithub className="size-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
