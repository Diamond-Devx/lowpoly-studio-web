"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface StatCounterProps {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export function StatCounter({
  value,
  label,
  prefix = "",
  suffix = "",
  duration = 2000,
}: StatCounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;

    if (value === 0) {
      setCount(0);
      return;
    }

    // Respect reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setCount(value);
      return;
    }

    const start = 0;
    const end = value;
    const startTime = performance.now();
    let frameId = 0;

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * (end - start) + start);

      setCount(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(updateCounter);
      } else {
        setCount(end);
      }
    };

    frameId = requestAnimationFrame(updateCounter);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value, duration]);

  return (
    <div ref={ref} className="flex flex-col items-center sm:items-start text-center sm:text-left">
      <div className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-text">
        <span className="text-accent">{prefix}</span>
        <span>{count.toLocaleString()}</span>
        <span className="text-accent">{suffix}</span>
      </div>
      <div className="mt-1 text-sm font-medium text-text-muted">
        {label}
      </div>
    </div>
  );
}
