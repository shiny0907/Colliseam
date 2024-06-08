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
          <button className="flex items-center font-bold gap-2">
            <FaChevronLeft /> Back
          </button>
          <Image src={NexusLogoWebp} width={150} />
        </nav>

        <div className="w-[60%] mx-auto flex-1 flex items-center justify-center flex-col">
          <div className="w-full mb-6">
            <h1 className="font-bold mb-2 text-5xl">Welcome</h1>
            <p className="font-semibold">
              Don't have an account?{" "}
              <Link href="/accounts/signup" className=" text-primary">
                Sign Up
              </Link>
            </p>
          </div>

          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <label className="text-red-500 text-sm font-medium">
                {error.username} {error.password}
              </label>
            )}

            <div className="relative group">
              <label
                htmlFor="email"
                className="block text-[#00000055] px-3 mx-3 text-xs bg-white w-fit font-bold translate-y-3 z-[50] relative group-focus-within:text-black duration-300"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                className="z-[10] relative border-[1px] border-[#00000055] rounded-full w-full p-3 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>

            <div className="relative group">
              <label
                htmlFor="password"
                className="block text-[#00000055] px-3 mx-3 text-xs bg-white w-fit font-bold translate-y-3 z-[50] relative group-focus-within:text-black duration-300"
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                className="border-[1px] border-[#00000055] rounded-full w-full p-3 outline-none bg-transparent focus:border-black duration-300"
              />
            </div>

            <button type="submit" className="text-white font-bold mt-4 justify-center w-full rounded-full bg-primary py-3 cursor-pointer">
              Login
            </button>
          </form>

          <div className="w-full relative flex justify-center my-6">
            <div className="z-10 absolute top-1/2 -translate-y-1/2 border-[1px] border-b-0 border-[#00000055] w-full"></div>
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
