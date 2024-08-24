import Image from "next/image";

import SectionTitle from "./SectionTitle";

import ProjectManagement from "../../../../../public/images/Project-Management.png";
import Clock from "../../../../../public/images/Clock.png";
import Goal from "../../../../../public/images/Goal.png";

const FeatureSec = () => {
  return (
    <section className="flex h-screen flex-col bg-[#151515] pt-[8vh]">
      <SectionTitle sectionName={"Projects"} heading={"Seamless Project Discovery"} subHeading={"Find Your Next Big Project"} />

      <div className="flex flex-grow items-center justify-center">
        <div className="mx-auto grid w-[90vw] grid-cols-3 gap-20 2xl:gap-24">
          {[
            {
              title: "Tailored to Your Interests",
              content: "Nexus curates projects that align with your interests, ensuring you always find something that excites you.",
              image: ProjectManagement,
            },
            {
              title: "Flexible Opportunities",
              content: "From small, passion-driven endeavors to large-scale collaborations, Nexus offers projects that suit your needs.",
              image: Goal,
            },
            {
              title: "Get Started Quickly",
              content: "You can quickly browse through available projects, view details, and join the ones that resonate with you.",
              image: Clock,
            },
          ].map(({ title, content, image }) => (
            <div key={title} className="text-center">
              <div className="mx-auto mb-2 flex size-20 items-center justify-center rounded-full bg-[#cedeff]">
                <Image src={image} className="w-3/5" alt={title + " Icon"} />
              </div>
              <h1 className="font-fira my-8 whitespace-nowrap font-bold text-primary lg:text-xl 2xl:text-3xl">{title}</h1>
              <p className="text-md text-pretty font-semibold leading-normal text-white/75 lg:text-xl">{content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSec;
