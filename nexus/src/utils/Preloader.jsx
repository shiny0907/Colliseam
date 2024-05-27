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

export default function Preloader() {

  useEffect(() => {
    preloadAnimation();
  }, []);

  

  return (
    <div className={`${AlergiaWideBold.className} preloader  flex flex-col items-center justify-center`}>
        <div className=' flex justify-center items-center w-full'>
          <Image src={logoNetwork} alt="Nexus Network" width={250} height={'auto'} className='network' /> 
        </div>
        <div className="counter text-4xl text-black mt-8 translate-y-8">100</div>
      
    </div>
  );
}
