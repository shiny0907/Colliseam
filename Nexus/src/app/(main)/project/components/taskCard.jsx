import Image from "next/image";
import dricpic from "../../../../../public/images/dricpic.jpg"
import shinypic from "../../../../../public/images/shinypic.jpg"
import hasanpic from "../../../../../public/images/hasanpic.webp"
import arrowupgreen from "../../../../../public/images/arrowupgreen.png"

export default function taskCard()
{
    return(
        <>
            <div className="w-80 px-4 py-3 flex flex-col gap-2 rounded-2xl border border-blackLight">
        <h3 className="text-white font-semibold text-base">asdjkadjhasdhsajha...</h3>
        <p className="text-white/70 font-medium text-semibold">Lorem ipsum dolor sit amet consectetur</p>
        <div className="flex gap-2">
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Question</h2>
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Tailwind</h2>
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Question</h2>
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Tailwind</h2>
        </div>
        <div className="flex gap-2 justify-between place-items-center">
          <div className="flex justify-center place-items-center">
            <Image src={shinypic} height={32} width={32} className="rounded-full border-[3px] border-black"/>
            <Image src={hasanpic} height={32} width={32} className="rounded-full ml-[-10px] border-[3px] border-black"/>
            <Image src={dricpic} height={32} width={32} className="rounded-full ml-[-10px] border-[3px] border-black"/>
          </div>
          <div className="flex gap-2 justify-center place-items-center">
            <h2 className="rounded-full bg-blackLighter px-3 py-[6px] text-sm font-semibold text-white">Thurs 9:00PM</h2>
            <button className="flex justify-center place-items-center bg-green-500/50 w-8 h-8 px-1 py-3 rounded-full">
            <Image src={arrowupgreen} height={16} width={16}/>
            </button>
          </div>
        </div>
      </div>
        </>
    );
}