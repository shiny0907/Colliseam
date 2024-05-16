import Link from 'next/link'
import Image from 'next/image'
import Home from '../../../../../public/icons/home_1x.webp'

export default function LeftPnlSect1() {
    return (
        <div className={`flex flex-col justify-start items-start mt-6 space-y-4`}>
            <div className=' text-base font-medium self-start space-y-2'>
                <div className="flex space-x-2 h-max items-center ml-2">
                    <Image src={Home} width={20} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="" className='font-bold'>Home</Link>
                </div>
                <div className="flex ml-2"><Link href="">Explore</Link></div>
                <div className="flex ml-2"><Link href="">Work</Link></div>
                <div className="flex ml-2"><Link href="">Messages</Link></div>
                <div className=""><button className="bg-[#1736A6] text-white rounded-full px-4 py-2">Create Post +</button></div>
            </div>
        </div>
    )
}
