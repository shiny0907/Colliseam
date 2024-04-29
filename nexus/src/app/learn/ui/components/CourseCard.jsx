import Link from 'next/link'

export default function Card({name, enrolled, link, image}) {

    return(
        <div className="flex flex-col h-48 rounded-lg bg-[#A4BDE2] font-semibold p-4 transition-all duration-150 hover:scale-105 hover:cursor-pointer hover:drop-shadow-courses ">
            <Link href={link}>
                <div>
                    <h1>{name}</h1>
                </div>
                <div></div>
                <div>
                    <p>{enrolled} taking course.</p>
                </div>
            </Link>
        </div>
    )
}