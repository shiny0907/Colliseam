"use client";
import { useState } from "react";

import { signup } from "@/app/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";
import TransitionLink from "@/app/ui/components/TransitionLink";

import Image from "next/image";
import ContractSigning from "../../../../public/images/accounts-signing.webp";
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

export default function SignUpPage() {
  const [error, setError] = useState({
    email: "",
    password: "",
    username: "",
    name: "",
    all: "",
  });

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
    }
  };

  return (
    <main className="flex h-screen overflow-hidden bg-blackLight text-white">
      <section className="h-full w-[38%] p-[2vw]">
        <h1 className="font-fira font-extraBold mb-4 text-5xl leading-snug">
          Sign Up and <br /> Get Started!
        </h1>
        <div className="relative z-50 w-[110%] translate-x-12">
          <Image src={ContractSigning} className="w-full" />
        </div>
      </section>

      <section className="relative flex h-full w-[62%] items-center justify-center rounded-l-3xl bg-black">
        <nav className="absolute left-0 top-0 flex w-full items-center justify-between p-[2vw]">
          <TransitionLink href="/" customClass="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </TransitionLink>
          <Image src={NexusLogoWebp} width={150} />
        </nav>

        <div className="mx-auto w-[60%]">
          <div className="mb-10 w-full font-semibold">
            <h1 className="font-fira mb-2 text-5xl font-bold">Join Us</h1>
            <p className="opacity-90">
              Already have an account?{" "}
              <TransitionLink href="/accounts/login" customClass="text-primary">
                Login
              </TransitionLink>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmitStep1}>
            {error && (
              <label className="text-sm font-medium text-red-500">
                {error.username} {error.password}
              </label>
            )}

            <div className="group relative mb-6 mt-2">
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
              Sign Up
            </button>
          </form>

          <div className="relative my-6 flex w-full justify-center">
            <div className="absolute top-1/2 h-[1px] w-full -translate-y-1/2 bg-blackLight"></div>
            <h2 className="font-fira z-10 bg-black px-5 font-semibold leading-none text-[#ffffffaa]">OR</h2>
          </div>

          <article className="flex w-full justify-evenly text-base font-semibold">
            <button className="flex items-center justify-center gap-3 rounded-full border border-blackLight px-5 py-3">
              <Image src={Google} className="size-6" /> Sign In With Google
            </button>
            <button className="flex items-center justify-center gap-3 rounded-full border border-blackLight px-5 py-3">
              <FaGithub className="size-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
