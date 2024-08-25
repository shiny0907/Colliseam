import Link from 'next/link'

export default function Legal() {
    const legalInfo = {
        "Privacy Policy": "https://www.nexdev.org/legal/privacy",
        "Terms of Service": "https://www.nexdev.org/legal/terms",
        "Terms of Use": "https://www.nexdev.org/legal/use"
    }
    return (
        <div className="h-full w-full ">
            <div className="w-full h-full font-bold">
                <h1 className='font-bold text-xl'>Legal</h1>
                {legalInfo.map( (item, i) => {
                    <Link key={i} href={item} className="w-fit text-left text-base font-normal text-white/40 transition-all ease-in-out hover:text-white/65">
                        {item}
                    </Link>
                })}
            </div>
        </div>
    );
}