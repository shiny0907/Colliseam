import Trending from "@/app/home/components/trending";
import Jobs from "@/app/home/components/jobs";
import Search from "@/app/home/components/search";

export default function RightPanel() {
  return (
    <div className="sticky top-0 h-svh w-max flex flex-col justify-around">
      {/* Insert trending things, jobs */}
      <div className="flex flex-col space-y-4 ">
        <Search />
        <Trending />
        <Jobs />
      </div>
    </div>
  );
}
