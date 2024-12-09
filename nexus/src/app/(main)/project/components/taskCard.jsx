import Image from "next/image";
import dricpic from "../../../../../public/images/dricpic.jpg"
import shinypic from "../../../../../public/images/shinypic.jpg"
import hasanpic from "../../../../../public/images/hasanpic.webp"
import arrowupgreen from "../../../../../public/images/arrowupgreen.png"
import { useState, useRef, useEffect } from "react";

export default function taskCard({title, description, tags, assignedMembers, priorityLevel, dueDate}) {
    const [isSelected, setIsSelected] = useState(false);
    const cardRef = useRef(null);

    const handleClickOutside = (event) => {
        if (cardRef.current && !cardRef.current.contains(event.target)) {
            setIsSelected(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const dueDateObj = new Date(dueDate);
    const currentYear = new Date().getFullYear();
    const showYear = dueDateObj.getFullYear() !== currentYear;

    const formattedDueDate = dueDateObj.toLocaleString('en-US', {
        weekday: 'short', // e.g., "Thurs"
        day: 'numeric',   // e.g., "9"
        year: showYear ? 'numeric' : undefined,  // Show year only if different
        hour: 'numeric',  // e.g., "9"
        minute: '2-digit', // e.g., "00"
        hour12: true      // e.g., "PM"
    });

    // console.log('Tags', tags)
    return(
        
      <div 
        ref={cardRef}
        className={`h-max w-80 px-4 py-3 flex flex-col gap-2 rounded-2xl border-2 ${isSelected ? 'border-primary' : 'border-blackLighter'}`}
        onClick={() => setIsSelected(true)}
      >
        <h3 className="text-white font-semibold text-base">{title}</h3>
        <p className="text-white/70 font-medium text-semibold">{description}</p>
        <div className="flex gap-2">
          {tags.map( (tag) => {
            <h2 key={tag} className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">{tag}</h2>
          })}
          {/* <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Tailwind</h2>
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Question</h2>
          <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">Tailwind</h2> */}
        </div>
        <div className="flex gap-2 justify-between place-items-center">
          <div className="flex justify-center place-items-center -space-x-2">
            {assignedMembers.slice(0, 3).map((member) => (
              <Image 
                key={member.username}
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${member.avatar_url}`}
                height={32} 
                width={32} 
                className="rounded-full border-[3px] border-black"
                alt={member.username+"'s avatar"}
              />
            ))}
          </div>
          <div className="flex gap-2 justify-center place-items-center">
            {/* <h2 className="rounded-full bg-blackLighter px-3 py-[6px] text-sm font-semibold text-white">Thurs 9:00PM</h2> */}
            <h2 className="rounded-full bg-blackLighter px-3 py-[6px] text-sm font-semibold text-white">{formattedDueDate}</h2>

            <button className="flex justify-center place-items-center bg-green-500/50 w-8 h-8 px-1 py-3 rounded-full">
              <Image src={arrowupgreen} height={16} width={16}/>
            </button>
          </div>
        </div>
      </div>
    );
}