import Image from "next/image";

import CollaborateIcon from "../../../../../public/images/Collaboration.png";
import PostIcon from "../../../../../public/images/Post.png";
import FindPeopleIcon from "../../../../../public/images/FindPeople.png";

const FeatureSec = () => {
  return (
    <section id="features" className="mt-40 h-screen px-10">
      <h1 className="font-mont mb-8 text-[3.4vw] font-semibold">Features</h1>

      <div className="flex flex-grow items-center justify-center">
        <div className="grid grid-cols-3 gap-8 xl:gap-10 2xl:gap-12">
          {[
            {
              title: "Project Collaboration",
              content:
                "Discover projects to join based on skill level, interest, and availability. Communicate with team members in a built-in chat system.",
              image: CollaborateIcon,
            },
            {
              title: "Post & Engage",
              content: "Share ideas, updates, and experiences with a feed-style posting system. Ask for help or provide guidance to others.",
              image: PostIcon,
            },
            {
              title: "Find the Right People",
              content: "Smart filters to match with potential collaborators. A structured way to showcase your portfolio and past projects.",
              image: FindPeopleIcon,
            },
          ].map(({ title, content, image }) => (
            <div key={title} className="rounded-3xl border border-white/15 bg-[#151515] xl:px-4 xl:py-8 2xl:px-8 2xl:py-16">
              <div className="mb-16">
                <Image src={image} className="w-20" alt={title + " Icon"} />
              </div>
              <h1 className="font-mont my-4 whitespace-nowrap font-semibold lg:text-xl xl:text-2xl 2xl:my-6 2xl:text-3xl 3xl:text-4xl 4xl:text-5xl">
                {title}
              </h1>
              <p className="text-pretty text-base text-white/75 xl:text-lg 2xl:text-xl 3xl:text-2xl 4xl:text-3xl">{content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSec;
