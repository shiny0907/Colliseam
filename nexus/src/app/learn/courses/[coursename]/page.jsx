import { handleSpecificLoad } from "@/global/functionality/storing";
import CourseDescr from "@/app/learn/courses/components/CourseDescr"
import CourseMain from "@/app/learn/courses/components/CourseMain"


export default function Course({ params }) {
  const cname = params.coursename;

  const courseName = cname.charAt(0).toUpperCase() + cname.slice(1);
  


  return (<>
      <div className="h-full flex flex-col space-y-4 md:space-y-10 p-12 ">
        <div className="">
          <h1 className=" text-4xl font-bold">Learn {courseName}</h1>
        </div>
        <section className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4"> {/* This is the section for the course content */}
          <CourseMain/>
        </section>

        <div className="flex justify-center">
          <CourseDescr courseName={courseName}/>
        </div>
      </div>
    </>);
}
