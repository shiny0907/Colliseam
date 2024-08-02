"use client";
import Image from "next/image";
import ForYou from "../../../../../../public/icons/plus_math_1x.webp";

export default function ForYouItem({ title, description, image, link, source, date }) {
  return (
    <div className="flex h-full w-full">
      <div className="flex h-full w-full flex-row space-x-6 font-medium">
        <div className="-mr-5 flex h-[2rem] w-[2rem] shrink-0 rounded-full bg-[#D9D9D9]">
          {/* <Image src={image} alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" /> */}
        </div>
        <div className="flex w-full items-center">
          <h1 className={`text-base`}>{title}</h1>
          <Image
            src={ForYou}
            width={20}
<<<<<<< HEAD
            height={20}
=======
            height={"auto"}
>>>>>>> a827d777fcda3ed6cb6e4536671e24d12ca2c1ea
            className="ml-auto cursor-pointer transition-all duration-150 ease-in-out hover:rotate-180"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
