"use client";

import Image from "next/image";
import Google from "../../../../../public/icons/accounts-google.png";
import { signInWithGoogle } from "@/app/login/action";

const SignInWithGoogleButton = () => {
  return (
    <button 
        className="flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5 hover:bg-white/10 hover:border-white/50"
        onClick={()=> {
            signInWithGoogle();
        }}
        >
            <Image 
                src={Google} 
                className="size-6" 
                alt="Google Logo"
            /> 
            Sign In With Google
    </button>
  );
};

export default SignInWithGoogleButton;