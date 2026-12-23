//@ts-nocheck
"use client";
import type { StaticImport } from "next/dist/shared/lib/get-img-props";
import { Images } from "lucide-react";
import Image from "next/image";

export default function MiniThumbnail({ image, length }: { image: string | StaticImport; length: number }) {
  return (
    <div className="relative">
      <div className="relative h-[5.5rem] w-full">
        <Image
          fill
          src={"http://localhost:54321/storage/v1/object/public/posts/" + image}
          alt="..."
          className="rounded-xl object-cover"
        />
      </div>
      {length > 1 && (
        <div className="absolute bottom-1 right-1 flex flex-row rounded-xl bg-black px-2 py-1 text-white">
          <p className="mr-1 text-sm">{length}</p>
          <Images size="1em" className="text-lg" />
        </div>
      )}
    </div>
  );
}
