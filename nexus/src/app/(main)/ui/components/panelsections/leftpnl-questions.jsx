import QuestionsItem from "./questionsitem";
import { FaChevronDown } from "react-icons/fa";

export default function LeftPnlQuestions() {
  return (
    <div className={`text-base mt-2 py-5 border-y-[#222] border-t-[1px]`}>
      <h1 className="flex justify-between items-center font-bold mb-5">
        Your Questions
        <FaChevronDown />
      </h1>

      <div className="flex flex-col gap-3">
        <QuestionsItem isPinned={true} title={`Node Js`} />
        <QuestionsItem title={`Neuralink`} />
        <QuestionsItem title={`Nexus`} />
      </div>
    </div>
  );
}
