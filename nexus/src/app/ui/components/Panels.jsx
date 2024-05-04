'use client'
import { useEffect } from "react"
import {landPnls} from '@/utils/animations/loadIn'
import {landPnls2} from '@/utils/animations/loadIn'

export default function Panels() {

    useEffect( () => {
        landPnls();
        landPnls2();
    })

    return(
        <div className="hidden md:flex flex-col h-max -space-y-12 mt-11 w-max ">
            <div className="flex flex-row space-x-4 space-y-24">
                <div className="panel opacity-0 translate-y-6 w-48 h-72 bg-[#12315B] rounded-3xl z-0" />
                <div className="panel2 opacity-0 -translate-y-6 w-48 h-72 bg-[#12315B] rounded-3xl z-10" />
            </div>
            <div className="flex flex-row space-x-4 space-y-24">
                <div className="panel opacity-0 translate-y-6 w-48 h-60 bg-gradient-to-b from-[#12315B] to-transparent rounded-3xl z-10" />
                <div className="panel2 opacity-0 -translate-y-6 w-48 h-52 bg-gradient-to-b from-[#12315B] to-transparent rounded-3xl z-10" />
            </div>
        </div>   
    )
}