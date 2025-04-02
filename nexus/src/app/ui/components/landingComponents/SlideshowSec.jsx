import Image from "next/image";

import ApplicationPic from "../../../../../public/images/featuredAppPic.png";

const SlideshowSec = () => {
  return (
    <section className="Featured-Gradient mx-10 flex h-[90vh] items-center justify-center rounded-3xl">
      <div className="flex items-center justify-center">
        <Image className="h-[65vh] w-auto" src={ApplicationPic} alt="application featured picture" />
      </div>
    </section>
  );
};

export default SlideshowSec;
