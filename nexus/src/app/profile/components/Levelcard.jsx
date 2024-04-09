'use client'
import { useState, useEffect } from 'react'
export default function LevelCard({level, xp, xpNeeded, value, max}) {
    // const [level, setLevel] = useState(1)
    return(
        <div className="w-full col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 h-full md:h-4/6 ">
            <h1 className="text-xl font-semibold">Level {level}</h1>  
            <p className="text-lg font-medium"> {xp} / {xpNeeded}xp </p>
            <progress className="progress progress-primary w-56" value={value < 2 ? 1 : value} max={level === 1 ? 100 : max}></progress>
        </div>
    )
}