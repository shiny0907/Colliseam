import { motion } from "framer-motion";
import { useState } from "react";

const SpecialButton = ({
  children,
  bgColor = "bg-primary",
  coverBgColor = "bg-white",
  textColor = "text-white",
  coverTextColor = "text-black",
  icon = null,
  borderWidth = "border-none",
  borderColor = "border-transparent",
  hoverBorderColor = "border-white",
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`button group relative overflow-hidden duration-200 ${bgColor} ${borderWidth} ${isHovered ? hoverBorderColor : borderColor} border`}
    >
      {/* Cover */}
      <motion.span
        initial={"hidden"}
        animate={!isHovered ? "hidden" : "show"}
        variants={{
          hidden: { scaleY: 0, scaleX: 0, borderTopLeftRadius: "999px", borderTopRightRadius: "999px" },
          show: { scaleY: 1, scaleX: 1, borderTopLeftRadius: "20px", borderTopRightRadius: "20px" },
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`absolute bottom-0 block h-full w-full origin-bottom ${coverBgColor}`}
      />

      {/* Text and Icon */}
      <div className="relative overflow-hidden">
        <motion.span
          animate={isHovered ? "hidden" : "show"}
          variants={{
            show: { y: "0%" },
            hidden: { y: "-100%" },
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`flex items-center justify-center gap-2 ${textColor}`}
        >
          {children} {icon}
        </motion.span>

        <motion.span
          animate={!isHovered ? "hidden" : "show"}
          variants={{
            hidden: { y: "100%" },
            show: { y: "0%" },
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`absolute left-0 top-0 flex items-center justify-center gap-2 ${coverTextColor}`}
        >
          {children} {icon}
        </motion.span>
      </div>
    </motion.button>
  );
};

export default SpecialButton;
