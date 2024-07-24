import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";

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
