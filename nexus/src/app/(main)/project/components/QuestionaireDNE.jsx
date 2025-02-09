"use client";
import Image from "next/image";
import Link from "next/link";
import Tag from "@/app/ui/components/Tag";
import { useState } from "react";

export default function QuestionaireDNE({ onClose }) {
  return (
    <>
      <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center overflow-hidden`}>
        <div className="flex h-[15rem] w-[25rem] flex-col items-center justify-center space-y-2 overflow-hidden rounded-3xl border border-blackLight bg-black p-5">
          <h1 className="text-center text-3xl font-bold text-white">Questionaire is not available.</h1>
          <div className="flex flex-col items-center text-white">
            <h1 className="mb-2 font-semibold">The owner hasn't made a questionaire yet.</h1>
            <p className="mb-2 font-semibold">Please come back later.</p>
            <button onClick={() => onClose()} className="w-max rounded-full bg-blackLighter px-3 py-2 font-semibold hover:bg-blackLight">
              Okay!
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
