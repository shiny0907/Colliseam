import { AlbulaPro, AlbulaRegular } from "@/utils/fonts/font"
import JobsItem from '@/app/home/components/jobs-item'
import Default from '../../../../public/prflpic/default.jpg'


export default function Jobs() {

    // bg-[#F7F7F7]
    return(
        <div className={`${AlbulaPro.className} flex h-[18rem] w-full rounded-3xl`}>
            <div className="  w-full h-full flex flex-col space-y-2 rounded-3xl p-4  bg-[#F7F7F7] bg-opacity-40 ">
                <h1 className={`${AlbulaPro.className} text-xl border-b-2 border-b-[#1E1E1E] border-opacity-10`}>Jobs</h1>
                <div className={`${AlbulaRegular.className} flex flex-col space-y-4 h-full overflow-y-scroll scrollbar-thin scrollbar-hidden`}>
                    <JobsItem title={`Nexus`} description={`Lorem ipsum dolor sit amet consectetur`} image={Default} date={`5/13/24`} /> {/* can add 3 more characters */}
                    <JobsItem title={`Discord`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                    <JobsItem title={`Microsoft`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                    <JobsItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                </div>
                
            </div>
        </div>
    )
}