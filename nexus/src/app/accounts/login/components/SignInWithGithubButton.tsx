"use client";

import { FaGithub, FaChevronLeft } from "react-icons/fa";
import { signInWithGithub } from "@/app/login/action";

const SignInWithGithubButton = () => {
  return (
    <button 
        className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5 hover:bg-white/10 hover:border-white/50"
        onClick={()=> {
            signInWithGithub();
        }}
        >
            <FaGithub className="size-6" /> Sign In With Github
    </button>
  );
};

export default SignInWithGithubButton;