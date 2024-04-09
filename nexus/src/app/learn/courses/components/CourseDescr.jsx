

export default function CourseDescription({courseName, creator}) {
    // fetch course description

    const description = "This is a course description for the course " + courseName + "."; // fetched course description
    
    return (
        <div className="flex flex-col bg-neutral-200 text-black w-1/2 md:w-1/4 rounded-lg p-2">
            <div className="">
                <h1 className="font-semibold text-xl">Course Description</h1>
            </div>
            <div className="flex flex-col">
                <div className="mb-1">
                    Created by: {creator}
                </div>
                {description}
            </div>

        </div>
    )
}