import { AlbulaPro, AlbulaRegular } from "@/utils/fonts/font"
import TrendItem from "./trend-item"

export default function Trending() {


    return(
        <div className={`${AlbulaPro.className} flex h-2/5 w-full  rounded-3xl`}>
            <div className=" overflow-y-scroll w-full h-full flex flex-col space-y-2 rounded-3xl p-4 border-2 border-[#1E1E1E] border-opacity-25 bg-[#D9D9D9] bg-opacity-40 ">
                <h1 className={`${AlbulaPro.className} text-xl`}>Trending</h1>
                <div className={`${AlbulaRegular.className} flex flex-col space-y-4 h-full`}>
                    <TrendItem title={`NextJS`} description={`Lorem ipsum dolor sit amet consectetur`} /> {/* can add 3 more characters */}
                    <TrendItem title={`Angular`} description={`Lorem ipsum dolor sit amet consetur.`} />
                    <TrendItem title={`Python`} description={`Lorem ipsum dolor sit amet consetur.`} />
                    <TrendItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} />
                </div>
                
            </div>
        </div>
    )
}