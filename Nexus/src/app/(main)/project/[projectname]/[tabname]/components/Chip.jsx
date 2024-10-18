import LowPriority from "../../../../../../../public/icons/low-priority.svg";
import MidPriority from "../../../../../../../public/icons/mid-priority.svg";
import HighPriority from "../../../../../../../public/icons/high-priority.svg";
import Image from "next/image";

const Chip = ({ priority = "low", size = 8 }) => {
  return (
    <div className="flex items-center gap-2">
      {priority === "low" && <Image className={`size-${size} rounded-full`} src={LowPriority} />}
      {priority === "mid" && <Image className={`size-${size} rounded-full`} src={MidPriority} />}
      {priority === "high" && <Image className={`size-${size} rounded-full`} src={HighPriority} />}
      <h2 className="capitalize">{priority} priority</h2>
    </div>
  );
};

export default Chip;
