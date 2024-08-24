import Image from "next/image";

import CommunitySectionPic from "../../../../../public/images/Community-Section-Pic.jpg";
import SectionTitle from "./SectionTitle";

const CommunitySec = () => {
  return (
    <section className="flex min-h-[85vh] flex-col justify-between">
      <SectionTitle sectionName={"Community"} heading={"Engage with the Community"} subHeading={"Share, Learn & Grow"} />

      <div className="flex items-center justify-between">
        <div className="ml-[5vw] w-2/5">
          <h3 className="font-fira text-4xl font-semibold">Join the Conversation</h3>
          <p className="my-8 text-xl text-white/75">
            Navigate our feed with ease using a robust tag system. Tags ensure your question and contributions reach the right audience. Weather
            you're seeking advice or sharing knowledge, Nexus makes it easy.
          </p>
          <button className="button bg-primary">Start Posting</button>
        </div>
        <div className="w-2/5 self-end overflow-hidden">
          <Image src={CommunitySectionPic} alt="3dlaptop" className="w-full" />
        </div>
      </div>
    </section>
  );
};

export default CommunitySec;
