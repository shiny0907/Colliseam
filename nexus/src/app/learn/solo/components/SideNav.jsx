'use client'
import Link from 'next/link';
import NavLinks from '@/app/learn/solo/components/nav-links';

export default function SideNav() {

    const docPgs = [
        { name: "Solo Learn", },
        { name: "Topics", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", }
    ]


    return (
        <div className="flex flex-col px-3 md:px-2">
        <div className=" pr-4 flex grow flex-row justify-between md:flex-col md:space-x-0 md:space-y-2 ">
            
            {docPgs.map( (docPg) => (
                <Link key={docPg.name} href="/learn/docs" className={` p-2

                ${docPg.name === "Solo Learn" ? "text-2xl font-bold p-4 bg-neutral-50 rounded-lg " : ""}
                
                `}>{docPg.name}</Link>
            ))

            }


            {/* <div className="hidden h-auto w-full grow rounded-md bg-gray-50 md:block"></div> */}
        </div>
        </div>
    );
}