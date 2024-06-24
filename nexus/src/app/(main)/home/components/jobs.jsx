import JobsItem from "./jobs-item";
import Default from "../../../../../public/images/default-jobs.jpg";

export default function Jobs() {
  return (
    <>
      <nav className="flex items-center justify-between border-t-[1px] border-t-[#222] pt-5">
        <h1 className={`text-xl font-bold`}>Projects for You</h1>
        <button className="text-sm opacity-50">View More</button>
      </nav>
      <div className={`flex flex-col gap-4`}>
        <JobsItem title={`Nexus`} description={`Lorem ipsum dolor sit amet consectetur`} image={Default} date={`5/13/24`} />
        <JobsItem title={`Discord`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
        <JobsItem title={`Microsoft`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
        <JobsItem title={`Amazon`} description={`Lorem ipsum dolor sit amet consetur.`} image={Default} />
      </div>
    </>
  );
}
