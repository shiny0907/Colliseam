import TagsItem from "./tagsitem";
import { FaChevronDown } from "react-icons/fa";

export default function LeftPnlTags() {
  return (
    <div className={`text-base mt-2 pt-5 border-y-[#222] border-t-[1px]`}>
      <h1 className="flex justify-between items-center font-bold px-2 mb-5">
        Followed Tags
        <FaChevronDown />
      </h1>

      <div className="flex flex-col px-2 gap-2">
        <TagsItem isPinned={true} title={`Node Js`} />
        <TagsItem title={`Neuralink`} />
        <TagsItem title={`Nexus`} />
      </div>
    </div>
  );
}
