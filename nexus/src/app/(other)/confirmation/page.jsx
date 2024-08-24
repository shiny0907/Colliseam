'use client'
import { MdOutlineMarkEmailUnread } from "react-icons/md";

export default function EmailConfirmation() {
    return (
        <div className="h-screen w-screen flex-col items-center justify-between">
            {/* <div className=""> */}
            {/* </div> */}
            <div className="h-full w-full flex flex-col space-y-12 items-center justify-center">
                <h1 className="font-bold text-3xl text-white">Check Your Email for the verification link!</h1>
                <MdOutlineMarkEmailUnread className="text-white font-medium text-9xl" />
            </div>
        </div>
    );
  }
  