'use client'
import { useState, useEffect } from 'react'
import styles from '@/app/ui/styles.module.css';

export default function AchievementsCard({latest, className}) {

    return(
        <div className={`${className} col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer`}>
            <h1 className="w-full text-xl font-semibold">Achievements</h1>
            <h2 className="text-lg font-medium">Latest Achievement</h2>
            <p className={` text-base font-bold inline-flex`}><span className={`${styles.infRotate} absolute`}>&#x2B50;</span> <span className='translate-x-6'>{
                latest !== '' ? latest : "No Achievements Yet"
            }</span></p> 
        </div>
    )
}