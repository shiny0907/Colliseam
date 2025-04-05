import LowPriority from "../../../../../../../public/icons/priority-low.svg";
import MidPriority from "../../../../../../../public/icons/priority-mid.svg";
import HighPriority from "../../../../../../../public/icons/priority-high.svg";
import Image from "next/image";

const Chip = ({ priority = "low", size = 7 }) => {
  return (
    <div className="flex items-center text-sm gap-2">
      {priority === "low" && <Image alt={priority + "priority icon"} className={`size-${size} rounded-full`} src={LowPriority} />}
      {priority === "mid" && <Image alt={priority + "priority icon"} className={`size-${size} rounded-full`} src={MidPriority} />}
      {priority === "high" && <Image alt={priority + "priority icon"} className={`size-${size} rounded-full`} src={HighPriority} />}
      <h2 className="font-semibold capitalize text-white/90">{priority} </h2>
    </div>
  );
};

export default Chip;
