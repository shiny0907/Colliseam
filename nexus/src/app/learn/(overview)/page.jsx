import Section1 from "@/app/learn/ui/learn-sections/Section1"
import Card from "@/app/learn/ui/components/CourseCard"
import Footer from "@/app/ui/components/Footer"
import SideNav from "@/app/learn/ui/components/sidenav";

export default function CoursesSearch() {
    return (
      <div className={`h-full`}>
            <div className="flex justify-center my-14">
                <h1 className="font-bold text-4xl">Courses</h1>
            </div>
            
            <div className="text-2xl pb-4">
                <form action="">
                    <label htmlFor="" className="mr-4">Search:</label>
                    <input type="text" placeholder="web development" className="px-2 border rounded-lg" />
                </form>
            </div>
            
            {/* <div className="h-[28rem] overflow-y-auto"> */}
                <div className="pb-12 grid grid-cols-4 gap-4 border-2 border-x-0 border-b-0 border-t-neutral-100 pt-4">
                    <Card name="HTML" enrolled="200" link="/learn/courses/html" />
                    <Card name="CSS" enrolled="200" link="/learn/courses/css" />
                    <Card name="JavaScript" enrolled="200" link="/learn/courses/javascript" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                    <Card name="HTML" enrolled="200" link="" />
                </div>
            {/* </div> */}
        </div>
    );
  }
  