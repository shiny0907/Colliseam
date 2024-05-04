'use client'
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from "@gsap/react";
import { CustomEase } from 'gsap/CustomEase';
import { AlergiaWideBold } from '@/utils/fonts/font';
import {preloadAnimation} from '@/utils/animations/loadIn';
// import { landLogo } from '@/utils/animations/landLogo';

import logoNetwork from '../../public/nexusbrand/logoNetwork_1x.webp'
import Image from 'next/image';

import './Preloader.css';

gsap.registerPlugin(useGSAP, CustomEase);

export default function Preloader() {

  useEffect(() => {
    preloadAnimation();
  }, []);

  return (
    <div className={`${AlergiaWideBold.className} preloader  flex items-center justify-center`}>
        <div className='absolute flex self-end justify-end w-full bg-red-500 items-center -translate-y-10'>
          <Image src={logoNetwork} alt="Nexus Network" width={80} height={80} className='network absolute opacity-50' /> 
        </div>
      <div className="texts-container text-4xl flex flex-col justify-center items-center">
        
        <div className="name text-6xl flex text-[#396BB7]">
            
            <span className="ttl translate-y-20 opacity-0">N</span>
            <span className="ttl translate-y-20 opacity-0">e</span>
            <span className="ttl translate-y-20 opacity-0">x</span>
            <span className="ttl translate-y-20 opacity-0">u</span>
            <span className="ttl translate-y-20 opacity-0">s</span>
        </div>
        <div className='animation w-full flex space-x-10 mt-18 text-[#396BB7]'>
            <span className="slogan translate-y-20 opacity-0">Learn.</span>
            <span className="slogan translate-y-20 opacity-0">Create.</span>
            <span className="slogan translate-y-20 opacity-0">Explore.</span>
        </div>
      </div>
    </div>
  );
}
