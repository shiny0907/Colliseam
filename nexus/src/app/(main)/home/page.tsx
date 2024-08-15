import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nexus | Home",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Home() {
  return (
    <div className="flex flex-grow justify-center">
      <div className="w-full max-w-[750px] border-blackLight md:w-4/5 md:border-x md:px-0">
        <Feed />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
