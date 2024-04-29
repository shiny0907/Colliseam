import Link from "next/link";

export default function SoloLearn() {

    return (
        <div className="ml-10 flex flex-col space-y-12 bg-[#EEEFF0] p-4 rounded-lg">
            <div className="text-3xl mb-2">
                <h1 className="font-bold text-[#396BB7]">Introduction</h1>
            </div>
            <div className="text-wrap w-5/6 ">
                <h1 className="text-xl font-semibold">Welcome!</h1>
                <p>
                    Welcome to the Nexus Solo Learn page! 
                    Here you can learn at your own pace, and on your own time. 
                    We have a variety of courses available for you to take all in reading format, and we are always adding more.
                    If you have any questions, feel free to <Link href="/contact" className=" underline font-medium">reach out to us.</Link>
                </p>

            </div>

            <div className="text-wrap w-5/6">
                <h1 className="text-xl font-semibold">Creators</h1>
                <p>
                    Our courses are created by the community, for the community. 
                        Many of the courses are created by developers who have 
                        been in the industry for years, and have a lot of knowledge to share, 
                        or they're created by developers who are just starting out and want to share what they've learned.
                    Either way, we are grateful for all of our creators and the time they put into creating these courses.
                    We are also grateful for the community of members who enjoy taking these courses, and we hope you learn a lot from them.

                        We are always looking for new courses and new creators to add to our platform,
                        so if you would like to become a creator, submit a brief description of your course, 
                        <Link href="/become-a-creator" className="underline">tell us about yourself</Link>, and we will get back to you as soon as possible.
                    {/* If you have a course you would like to submit, please <Link href="/contact" className=" underline font-medium">reach out to us.</Link> */}
                </p>

            </div>

        </div>
    )
}