import TrendItem from "./trend-item";
import "@/app/ui/styles.module.css";

export default function Trending() {
  return (
    <div className={` flex w-full rounded-3xl`}>
      <div className="  h-full flex flex-col space-y-2 rounded-3xl p-4 bg-[#F7F7F7] bg-opacity-40 ">
        <div className="flex items-center  border-b-2 border-b-[#1E1E1E] border-opacity-10">
          <h1 className={`text-xl font-bold `}>Trending</h1>
          <button className="ml-auto text-sm font-medium text-sky-700">Learn More</button>
        </div>
        <div className={` flex flex-col space-y-4 h-full w-full`}>
          <TrendItem title={`React`} description={`Lorem ipsum dolor sit amet consetur.`} /> {/* can add 3 more characters */}
          <TrendItem title={`NextJS`} description={`Lorem ipsum dolor sit amet consetur.`} /> {/* can add 3 more characters */}
          <TrendItem title={`Angular`} description={`Lorem ipsum dolor sit amet consetur.`} />
          <TrendItem title={`Python`} description={`Lorem ipsum dolor sit amet consetur.`} />
          <TrendItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} />
        </div>
      </div>
    </div>
  );
}
