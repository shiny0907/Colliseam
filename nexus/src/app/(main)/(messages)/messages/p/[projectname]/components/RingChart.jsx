const RingChart = ({ percentage, size = 160, strokeWidth = 16, primaryColor = "#007BFF", children }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-fit">
      {children}

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background ring (white ring) */}
        <circle stroke="#ffffff" fill="transparent" strokeWidth={strokeWidth} r={radius} cx={size / 2} cy={size / 2} />

        {/* Foreground ring (primary color ring) */}
        <circle
          stroke={primaryColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.35s" }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
    </div>
  );
};

export default RingChart;
