

export default function CoursesCard({courses, latest, className}){
    return (
        <div className={`${className} col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100  transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer`}>
            <h1 className="w-full text-xl font-semibold">Courses</h1>
            <h2 className="text-lg font-medium">Latest Course Taken</h2>
            <p className={` text-base font-bold `}>{latest}</p> 
        </div>
    )
}