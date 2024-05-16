import { AlbulaPro, AlbulaRegular } from "@/utils/fonts/font"
import JobsItem from '@/app/home/components/jobs-item'
import Default from '../../../../public/prflpic/default.jpg'


export default function Jobs() {


    return(
        <div className={`${AlbulaPro.className} flex h-[18rem] w-full rounded-3xl`}>
            <div className=" overflow-y-scroll w-full h-full flex flex-col space-y-2 rounded-3xl p-4 border-2 border-[#1E1E1E] border-opacity-25 bg-[#D9D9D9] bg-opacity-40 ">
                <h1 className={`${AlbulaPro.className} text-xl`}>Jobs</h1>
                <div className={`${AlbulaRegular.className} flex flex-col space-y-4 h-full`}>
                    <JobsItem title={`Nexus`} description={`Lorem ipsum dolor sit amet consectetur`} image={Default} date={`5/13/24`} /> {/* can add 3 more characters */}
                    <JobsItem title={`Discord`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                    <JobsItem title={`Microsoft`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                    <JobsItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
                </div>
                
            </div>
        </div>
    )
}