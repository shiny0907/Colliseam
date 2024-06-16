import QuestionsItem from "./questionsitem";
import { FaChevronDown } from "react-icons/fa";

export default function LeftPnlQuestions() {
  return (
    <div className={`text-base my-3 py-3 border-y-[#222] border-y-[2px]`}>
      <h1 className="flex justify-between items-center font-bold mb-4">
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
