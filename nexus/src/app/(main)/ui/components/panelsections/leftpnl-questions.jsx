import QuestionsItem from "./questionsitem";
import { FaChevronDown } from "react-icons/fa";

export default function LeftPnlQuestions() {
  return (
    <div className={`text-base mt-2 pt-5 border-y-[#222] border-t-[1px]`}>
      <h1 className="flex justify-between items-center font-bold px-2 mb-5">
        Your Questions
        <FaChevronDown />
      </h1>

      <div className="flex flex-col px-2 gap-3">
        <QuestionsItem isPinned={true} title={`Node Js`} />
        <QuestionsItem title={`Neuralink`} />
        <QuestionsItem title={`Nexus`} />
      </div>
    </div>
  );
}
