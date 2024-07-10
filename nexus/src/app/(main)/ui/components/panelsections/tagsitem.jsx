import Image from "next/image";
import { MdPushPin } from "react-icons/md";

export default function QuestionsItem({ isPinned = false, title }) {
  return (
    <button className="flex items-center gap-3 rounded-full px-3 py-2 duration-300 hover:bg-blackLight">
      <div className="flex flex-1 items-center justify-between">
        <h1>{title}</h1>
        {isPinned && <MdPushPin className="text-lg" />}
      </div>
    </button>
  );
}
