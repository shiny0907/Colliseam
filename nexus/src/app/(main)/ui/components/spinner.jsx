import { twMerge } from "tailwind-merge";

export default function Spinner({ className = "" }) {
  return (
    <div className={className}>
      <svg className="containerr" viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={17.5} fill="none" className="track" />
        <circle cx={20} cy={20} r={17.5} fill="none" className="car" />
      </svg>
      <style>
        {`
      .containerr {
        --uib-size: 100%;
        --uib-color: white;
        --uib-speed: 2s;
        --uib-bg-opacity: 0;
        height: var(--uib-size);
        width: var(--uib-size);
        transform-origin: center;
        animation: rotate var(--uib-speed) linear infinite;
        will-change: transform;
        overflow: visible;
      }
    
      .car {
        fill: none;
        stroke: var(--uib-color);
        stroke-dasharray: 1, 200;
        stroke-dashoffset: 0;
        stroke-linecap: round;
        animation: stretch calc(var(--uib-speed) * 0.75) ease-in-out infinite;
        will-change: stroke-dasharray, stroke-dashoffset;
        transition: stroke 0.5s ease;
      }
    
      .track {
        fill: none;
        stroke: var(--uib-color);
        opacity: var(--uib-bg-opacity);
        transition: stroke 0.5s ease;
      }
    
      @keyframes rotate {
        100% {
          transform: rotate(360deg);
        }
      }
    
      @keyframes stretch {
        0% {
          stroke-dasharray: 0, 150;
          stroke-dashoffset: 0;
        }
        50% {
          stroke-dasharray: 75, 150;
          stroke-dashoffset: -25;
        }
        100% {
          stroke-dashoffset: -100;
        }
      }
      `}
      </style>
    </div>
  );
}
