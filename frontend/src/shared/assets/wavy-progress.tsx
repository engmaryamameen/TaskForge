"use client";

import { useEffect, useState } from "react";

const outline = "M 26,4 C 29.2,4 30.8,6.6 33.8,7.8 C 36.8,9 39.8,8.2 41.6,10.4 C 43.4,12.6 42.6,15.6 43.8,18.6 C 45,21.6 48,23.2 48,26 C 48,28.8 45,30.4 43.8,33.4 C 42.6,36.4 43.4,39.4 41.6,41.6 C 39.8,43.8 36.8,43 33.8,44.2 C 30.8,45.4 29.2,48 26,48 C 22.8,48 21.2,45.4 18.2,44.2 C 15.2,43 12.2,43.8 10.4,41.6 C 8.6,39.4 9.4,36.4 8.2,33.4 C 7,30.4 4,28.8 4,26 C 4,23.2 7,21.6 8.2,18.6 C 9.4,15.6 8.6,12.6 10.4,10.4 C 12.2,8.2 15.2,9 18.2,7.8 C 21.2,6.6 22.8,4 26,4 Z";

export function WavyProgress({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const progress = Math.max(0, Math.min(100, value));

  useEffect(() => {
    setShowComplete(false);
    const timer = window.setTimeout(() => setDisplayValue(progress), 60);
    const completeTimer = progress === 100
      ? window.setTimeout(() => setShowComplete(true), 780)
      : undefined;
    return () => {
      window.clearTimeout(timer);
      if (completeTimer) window.clearTimeout(completeTimer);
    };
  }, [progress]);

  return (
    <svg width="60" height="60" viewBox="0 0 52 52" role="img" aria-label={`${progress}% complete`} className="shrink-0 overflow-visible">
      <path d={outline} fill={showComplete ? "#E8F7F2" : "none"} stroke={showComplete ? "#157F68" : "#E2E8F0"} strokeWidth="3.5" className="transition-[fill,stroke] duration-500 motion-reduce:transition-none" />
      <path d={outline} fill="none" stroke="#157F68" strokeWidth="3.75" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - displayValue} className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none" />
      {showComplete && <path d="m18 26 5 5 11-11" fill="none" stroke="#157F68" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
