import JobsItem from "@/app/home/components/jobs-item";
import Default from "../../../../public/images/default-jobs.jpg";

export default function Jobs() {
  // bg-[#F7F7F7]
  return (
    <div className={` flex w-full rounded-3xl`}>
      <div className="  w-full h-full flex flex-col space-y-2 rounded-3xl p-4  bg-[#F7F7F7] bg-opacity-40 ">
        <div className="flex items-center  border-b-2 border-b-[#1E1E1E] border-opacity-10">
          <h1 className={`text-xl font-bold `}>Jobs</h1>
          <button className="ml-auto text-sm font-medium text-sky-700">Learn More</button>
        </div>
        <div className={` flex flex-col space-y-4 h-full`}>
          <JobsItem title={`Nexus`} description={`Lorem ipsum dolor sit amet consectetur`} image={Default} date={`5/13/24`} />{" "}
          {/* can add 3 more characters */}
          <JobsItem title={`Discord`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
          <JobsItem title={`Microsoft`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
          <JobsItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
        </div>
      </div>
    </div>
  );
}
