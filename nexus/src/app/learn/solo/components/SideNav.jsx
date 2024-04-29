'use client'
import Link from 'next/link';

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
        <div className="flex flex-col px-3 md:px-2 bg-[#EEEFF0] rounded-lg">
            <div className=" pr-4 flex grow flex-row justify-between p-2 mt-0 md:mt-2 md:flex-col md:space-x-0 md:space-y-2 ">
                
                {docPgs.map( (docPg) => (
                    <Link key={docPg.name} href="/learn/solo" className={` p-2

                    ${docPg.name === "Solo Learn" ? " -ml-0 md:-ml-2 text-3xl font-bold p-4  rounded-lg " : ""}
                    
                    `}>{docPg.name}</Link>
                ))

                }
            </div>
        </div>
    );
}