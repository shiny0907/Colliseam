"use client";
import { useState } from "react";
import { signup } from "@/app/login/action"; // Ensure this import is correct
import Link from "next/link";

import Image from "next/image";
import ContractSigning from "../../../../public/images/accounts-signing.webp";
import Google from "../../../../public/icons/accounts-google.png";
import Github from "../../../../public/icons/accounts-github.png";
import NexusLogoWebp from "../../../../public/nexusbrand/nexuslogo.svg";
import { FaChevronLeft } from "react-icons/fa";

import { accountExists } from "@/utils/supabase/checks/functs";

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
    <main className="bg-primaryLight overflow-hidden h-screen flex items-center text-black">
      <section className="w-[38%] h-full rounded-r-3xl p-[2vw]">
        <h1 className="text-5xl leading-snug font-bold mb-4 text-primaryDark">Sign Up and Get Started!</h1>
        <div className="w-[110%] z-50 relative translate-x-12">
          <Image src={ContractSigning} className="w-full" />
        </div>
      </section>

      <section className="h-full bg-white w-[62%] rounded-l-[2rem] p-[2vw] flex flex-col">
        <nav className="flex items-center justify-between">
          <button className="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </button>
          <Image src={NexusLogoWebp} width={150} />
        </nav>

        <div className="w-[60%] mx-auto flex-1 flex items-center justify-center flex-col">
          <div className="w-full mb-6">
            <h1 className="font-bold mb-2 text-5xl">Join Us</h1>
            <p className="font-semibold">
              Already have an account?{" "}
              <Link href="/accounts/login" className=" text-primary">
                Login
              </Link>
            </p>
          </div>
          <form className="w-full" onSubmit={handleSubmitStep1}>
            {error && (
              <label className="text-red-500 text-sm font-medium">
                {error.username} {error.password}
              </label>
            )}

            <div className="relative group">
              <label
                htmlFor="email"
                className="mx-4 px-2 leading-none block text-[#00000055] text-xs bg-white w-fit font-bold translate-y-2 z-[50] relative group-focus-within:text-black duration-300"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                className="border border-[#00000055] rounded-full w-full p-3 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>
            {/*
<div className="relative group">

             <label htmlFor="username" className="mx-4 px-2 leading-none block text-[#00000055]  text-xs bg-white w-fit font-bold translate-y-2 z-[50] relative group-focus-within:text-black duration-300">
                Username
                </label>
                <input
                type="username"
                name="username"
                className="border-2 border-borderColor rounded-full w-full p-3 outline-none bg-transparent focus:border-primaryLight duration-300"
                />
                </div>
*/}
            <div className="relative group">
              <label
                htmlFor="password"
                className="mx-4 px-2 leading-none block text-[#00000055]  text-xs bg-white w-fit font-bold translate-y-2 z-[50] relative group-focus-within:text-black duration-300"
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                className="border border-[#00000055] rounded-full w-full p-3 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>

            {/*<div className="relative group">
              <label htmlFor="confirmPassword"
                  className="mx-4 px-2 leading-none block text-[#00000080]  text-xs bg-white w-fit font-bold translate-y-2 z-[50] relative group-focus-within:text-black duration-300"
                >
                  Confirm Password
                </label>
                <input
                  type="confirmPassword"
                  name="confirmPassword"
                  className="border-2 border-borderColor rounded-full w-full p-3 outline-none bg-transparent focus:border-primaryLight duration-300"
                />
            </div>*/}

            <button type="submit" className="text-white font-bold mt-4 justify-center w-full rounded-full bg-primary py-3 cursor-pointer">
              Sign Up
            </button>
          </form>

          <div className="w-full relative flex justify-center my-6">
            <div className="z-10 absolute top-1/2 -translate-y-1/2 border border-b-0 border-[#00000055] w-full"></div>
            <h2 className="relative z-20 bg-white text-[#00000055] font-semibold px-5">Or</h2>
          </div>

          <article className="flex justify-between w-full text-black text-base font-semibold">
            <button className="border border-[#00000055] rounded-full w-[47%] py-3 flex items-center justify-center gap-2">
              <Image src={Google} className="w-6" /> Sign In With Google
            </button>
            <button className="border border-[#00000055] rounded-full w-[47%] py-3 flex items-center justify-center gap-2">
              <Image src={Github} className="w-6" /> Sign In With Github
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
