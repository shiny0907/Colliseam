import { AlbulaPro, AlbulaRegular } from "@/utils/fonts/font"
import TrendItem from "./trend-item"
import '@/app/ui/styles.module.css'

export default function Trending() {


    return(
        <div className={`${AlbulaPro.className} flex h-[18rem] w-full rounded-3xl`}>
            <div className="  h-full flex flex-col space-y-2 rounded-3xl p-4 bg-[#F7F7F7] bg-opacity-40 ">
                <h1 className={`${AlbulaPro.className} text-xl border-b-2 border-b-[#1E1E1E] border-opacity-10`}>Trending</h1>
                <div className={`${AlbulaRegular.className} flex flex-col space-y-4 h-full w-full overflow-y-scroll px-0 scrollbar-thin scrollbar-hidden`}>
                    <TrendItem title={`React`} description={`Lorem ipsum dolor sit amet consetur.`} /> {/* can add 3 more characters */}
                    <TrendItem title={`NextJS`} description={`Lorem ipsum dolor sit amet consetur.`} /> {/* can add 3 more characters */}
                    <TrendItem title={`Angular`} description={`Lorem ipsum dolor sit amet consetur.`} />
                    <TrendItem title={`Python`} description={`Lorem ipsum dolor sit amet consetur.`} />
                    <TrendItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} />
                </div>
            </div>
        </div>
    )
}