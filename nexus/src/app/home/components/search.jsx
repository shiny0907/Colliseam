import Image from 'next/image'
import srch from '../../../../public/icons/home/search_01_2x.webp'

export default function Search() {

    return(
        <div className="flex h-[2.5rem] w-full">
            <div className="w-full h-full flex flex-row justify-end items-center space-x-4 rounded-full bg-[#D3D7DF] overflow-y-visible">
                {/* <h1>Search</h1> */}
                <Image src={srch} alt="" width={30} height={'auto'} className="ml-2 border-none"/>
                <input type="text" className="w-full h-4/5 bg-transparent border-none outline-none focus:outline-none rounded-full"/>
            </div>
        </div>
    )
}