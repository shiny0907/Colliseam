import Image from 'next/image'
import srch from '../../../../public/icons/search_1x.webp'

export default function Search() {

    return(
        <div className="flex h-[2.5rem] w-full">
            <div className="w-full h-full flex flex-row justify-end items-center space-x-8 rounded-full bg-[#D9D9D9] overflow-y-visible">
                {/* <h1>Search</h1> */}
                <Image src={srch} alt="" width={30} height={'auto'} className="ml-1 -mr-4 border-none"/>
                <input type="text" className="w-full h-4/5 bg-transparent border-none outline-none focus:outline-none rounded-full" placeholder="Search for jobs, companies, and more"/>
            </div>
        </div>
    )
}