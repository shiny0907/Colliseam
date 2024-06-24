import ProjectItem from "./projectitem.jsx";
import { FaChevronDown } from "react-icons/fa";

export default function LeftPnlProjects({ uuid }) {
  return (
    <div className="py-5">
      <h1 className="flex justify-between items-center font-bold border-y-[#222] border-t-[1px] px-2 py-5">
        Your Projects
        <FaChevronDown />
      </h1>

      <div className="flex flex-col px-2 gap-3">
        <ProjectItem isPinned={true} title={`Epic Legion`} />
        <ProjectItem title={`Neuralink`} />
        <ProjectItem title={`NorthStar`} />
      </div>
    </div>
  );
}
