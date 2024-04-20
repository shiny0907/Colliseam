import Link from 'next/link'

export default function CommunityCard({name, numMembers, link, image, className}) {

    return(
        <div className={`${className} flex flex-col rounded-lg bg-neutral-100 p-4 transition-all duration-150 hover:scale-105 hover:cursor-pointer hover:drop-shadow-courses `}>
            <Link href={link}>
                <div>
                    <h1>{name}</h1>
                </div>
                <div></div>
                <div>
                    <p>{numMembers} taking course.</p>
                </div>
            </Link>
        </div>
    )
}