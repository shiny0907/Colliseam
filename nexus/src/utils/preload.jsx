'use client'
import { useState, useEffect, useRef} from 'react'
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";
import './Load.css'

if (typeof window !== 'undefined') {
    gsap.registerPlugin(useGSAP, CustomEase);
  }

export default function Preload() {

    const [counter, setCounter] = useState(0);

    // function startLoader() {

        function updateCounter() {
            if(counter === 0){
                return;
            }
            setCount(counter +1)
            if(counter > 100){
                setCounter(100);
            }

            let delay = Math.floor(Math.random() * 200) + 50;
            setTimeout(updateCounter, delay)
        }
        updateCounter();
    // }

    useEffect( () => {
        // startLoader()
        updateCounter();
    }, [])

    let counterRef = useRef(null)
    let barRef = useRef(null)

    useGSAP( () => {
        gsap.to('.counter', {
            duration:  0.25,
            delay: 3.5, 
            opacity: 0,
            display: 'none',
            zIndex: -10000
            // visibility: 'hidden'
        });
    })

    useGSAP( () => {
        const bars = gsap.utils.toArray('.bar');
        bars.forEach( (bar) => {

            gsap.to(bar, {
                duration: 1.5,
                delay: 3.5, 
                height: 0,
                // visibility: 'hidden',
                zIndex: -10000,
                stagger: {
                    amount: 0.5,
                },
                display: 'none',
                ease: 'power4.inOut'
            })
            
        });
    })

    

    return (
        <>
        <h1 ref={(el) => (counterRef = el)} className="counter font-bold text-8xl">{counter}</h1>
        <div className="overlay">
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
        </div>
        </>
    )

}