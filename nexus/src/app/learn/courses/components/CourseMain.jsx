

export default function CourseMain({courseName}) {
    {/* Work on logic to log the amount of time someone has watched a video */}

    return (
        <>
        {/* This is the section for the course video */}
        <div className="w-[40rem] h-[20rem] md:w-[60rem] md:h-[30rem] p-2 bg-neutral-300 rounded-lg border-2 border-neutral-400"> 
            Video Goes Here
        </div>
        {/* This is the section for the course content */}
        <div className="p-4 bg-neutral-300 w-[40rem] h-full md:w-1/5 md:h-[30rem]">
          <h1 className="text-xl font-bold">Content</h1>
        </div>
        </>
    )
}