import TrendItem from "./trend-item";
import "@/app/ui/styles.module.css";

export default function Trending() {
  return (
    <>
      <nav className="flex items-center justify-between border-b-2 border-b-blackLight pb-4 mb-4">
        <h1 className={`text-xl font-bold`}>Trending</h1>
        <button className="text-sm opacity-50">View More</button>
      </nav>

      <div className={`flex flex-col gap-4`}>
        <TrendItem title={`React`} description={`Lorem ipsum dolor sit amet consetur.`} />
        <TrendItem title={`NextJS`} description={`Lorem ipsum dolor sit amet consetur.`} />
        <TrendItem title={`Angular`} description={`Lorem ipsum dolor sit amet consetur.`} />
        <TrendItem title={`Python`} description={`Lorem ipsum dolor sit amet consetur.`} />
        <TrendItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} />
      </div>
    </>
  );
}
