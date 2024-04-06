import Link from "next/link";
import { handleSpecificLoad } from "@/global/functionality/storing";

export default function NotFound({user}) {
    return (
        <div className="flex flex-col justify-center items-center h-svh">
            <h1 className="text-4xl font-bold">404 Not Found</h1>
            { user ? <><p className="text-lg font-semibold">The profile you're looking for, <span className="underline">{user}</span> does not exist.</p> 
            
            <div className="flex space-x-4">
                <button className=" p-2 bg-neutral-300 rounded-lg transition-all duration-150 hover:scale-105"><Link href="/">Go back</Link></button>
                <button className="p-2 bg-neutral-200 rounded-lg transition-all duration-150 hover:scale-105"><Link href={`/profile/${handleSpecificLoad('username')}`}>Visit to your Profile</Link></button>
            </div>
            </>
            : 
            <p className="text-lg font-semibold">The page you are looking for does not exist.</p>
            }
            
        </div>
    )
}