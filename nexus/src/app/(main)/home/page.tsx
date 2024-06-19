import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";

export default function Home() {
  return (
    <div className="flex flex-grow justify-center">
      <div className="px-[5%] md:px-0 md:border-x border-blackLight w-full max-w-[750px] md:w-4/5">
        <Feed />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
