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
      className="absolute left-5 top-0 -translate-y-1/2 bg-black px-2 text-sm font-bold text-[#ffffffbb] duration-300 group-focus-within:text-white"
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
    <main className="flex h-screen overflow-hidden bg-blackLight text-white">
      <section className="h-full w-[38%] p-[2vw]">
        <h1 className="font-fira font-extraBold mb-4 text-5xl leading-snug">
          Login and Resume <br />
          Your Journey!
        </h1>
        <div className="relative z-50 w-[110%] translate-x-12">
          <Image src={MedalTrophy} className="w-full" alt="Medal_Trophy" />
        </div>
      </section>

      <section className="relative flex h-full w-[62%] items-center justify-center rounded-l-3xl bg-black">
        <nav className="absolute left-0 top-0 flex w-full items-center justify-between p-[2vw]">
          <TransitionLink href="/" customClass="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </TransitionLink>
          <Image src={NexusLogoWebp} width={150} alt="Nexus Logo" />
        </nav>

        <div className="mx-auto w-[60%]">
          <div className="mb-10 w-full font-semibold">
            <h1 className="font-fira mb-2 text-5xl font-bold">Welcome</h1>
            <p className="opacity-90">
              Don't have an account?{" "}
              <TransitionLink href="/accounts/signup" customClass="text-primary">
                Sign Up
              </TransitionLink>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <label className="text-sm font-medium text-red-500">
                {error.username} {error.password}
              </label>
            )}

            <div className="group relative mb-6">
              <Label htmlFor="email">Email</Label>
              <input
                type="email"
                name="email"
                className="w-full rounded-full border-2 border-[#333] bg-transparent px-5 py-4 outline-none duration-300 focus:border-[#444]"
              />
            </div>

            <div className="group relative mb-6">
              <Label htmlFor="password">Password</Label>
              <input
                type="password"
                name="password"
                className="w-full rounded-full border-2 border-[#333] bg-transparent px-5 py-4 outline-none duration-300 focus:border-[#444]"
              />
            </div>

            <button type="submit" className="w-full cursor-pointer justify-center rounded-full bg-primary py-3 font-bold">
              Login
            </button>
          </form>

          <div className="relative my-6 flex w-full justify-center">
            <div className="absolute top-1/2 h-[1px] w-full -translate-y-1/2 bg-[#333]"></div>
            <h1 className="font-fira z-10 bg-black px-5 text-2xl font-semibold leading-none text-[#ffffff22]">OR</h1>
          </div>

          <article className="flex w-full justify-evenly text-base font-semibold">
            <button className="flex items-center justify-center gap-3 rounded-full border border-blackLight px-5 py-3">
              <Image src={Google} className="size-6" alt="Sign in With Google" /> Sign In With Google
            </button>
            <button className="flex items-center justify-center gap-3 rounded-full border border-[#333] px-5 py-3">
              <FaGithub className="size-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
