"use client";
import { useState, useEffect } from "react";

export default function Spinner({ className = "" }) {
  return (
    <div className={className} suppressHydrationWarning>
      <svg className="containerr" viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={17.5} fill="none" strokeWidth={3} className="track" />
        <circle cx={20} cy={20} r={17.5} fill="none" strokeWidth={3} className="car" />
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

export function DotPulseSpinner({ className = "" }) {
  const [style, setStyle] = useState("");

  useEffect(() => {
    setStyle(`
  .containerr {
    --uib-size: 1em;
    --uib-color: white;
    --uib-speed: 1.3s;
    --uib-dot-size: calc(var(--uib-size) * 0.24);
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--uib-dot-size);
    width: var(--uib-size);
  }

  .dot,
  .containerr::before,
  .containerr::after {
    content: '';
    display: block;
    height: var(--uib-dot-size);
    width: var(--uib-dot-size);
    border-radius: 50%;
    background-color: var(--uib-color);
    transform: scale(0);
    transition: background-color 0.3s ease;
  }

  .containerr::before {
    animation: pulse var(--uib-speed) ease-in-out calc(var(--uib-speed) * -0.375)
      infinite;
  }

  .dot {
    animation: pulse var(--uib-speed) ease-in-out calc(var(--uib-speed) * -0.25)
      infinite both;
  }

  .containerr::after {
    animation: pulse var(--uib-speed) ease-in-out calc(var(--uib-speed) * -0.125)
      infinite;
  }

  @keyframes pulse {
    0%,
    100% {
      transform: scale(0);
    }

    50% {
      transform: scale(1);
    }
  }`);
  }, []);

  return (
    <div className={className}>
      <div className="containerr">
        <div className="dot" />
      </div>

      <style>{style}</style>
    </div>
  );
}
