'use client'
import Link from "next/link";
import Welcome from '@/markdown/welcome.mdx'

function CustomH1({ children }) {
    return <h1 className='text-3xl font-bold text-[#396BB7] '>{children}</h1>
  }
   
const overrideComponents = {
    h1: CustomH1,
}

export default function SoloLearn() {

    return (
        <div className=" sticky ml-10 flex flex-col space-y-12 bg-[#EEEFF0] p-4 rounded-lg" suppressHydrationWarning>
            <Welcome components={overrideComponents}/>
        </div>
    )
}