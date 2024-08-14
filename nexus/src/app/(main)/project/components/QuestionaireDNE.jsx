'use client'
import Image from 'next/image'
import Link from 'next/link'    
import Tag from "@/app/ui/components/Tag";
import { useState } from 'react';

export default function QuestionaireDNE({ onClose }) {

    return (
        <>
            <div className={`no-scrollbar w-full h-full top-0 overflow-hidden flex items-center justify-center`}>
                <div className="p-5 bg-black flex flex-col items-center justify-center space-y-2 border border-blackLight overflow-hidden rounded-3xl w-[25rem] h-[15rem]">
                    <h1 className='font-bold text-3xl text-white text-center'>Questionaire is not available.</h1>
                    <div className='flex flex-col items-center text-white'>
                        <h1 className='font-semibold mb-2'>The owner hasn't made a questionaire yet.</h1>
                        <p className='font-semibold mb-2'>Please come back later.</p>
                        <button onClick={() => onClose()} className='bg-blackLighter px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight'>Okay!</button>
                    </div>
                </div>
            </div>
        </>
    );
}
