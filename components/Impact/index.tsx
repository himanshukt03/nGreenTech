"use client";

import { useEffect, useRef, useState } from "react";
import Eyebrow from "../Common/Eyebrow";

type Metric = {
  id: string;
  label: string;
  value: number;
  suffix?: string;
};

const metrics: Metric[] = [
  {
    id: "awareness",
    label: "Awareness Generated",
    value: 50000,
    suffix: "+",
  },
  {
    id: "ewaste",
    label: "E-Waste Collected",
    value: 500,
    suffix: "+ Kgs",
  },
  {
    id: "leaders",
    label: "Student Leaders",
    value: 25,
    suffix: "+",
  },
];

const animationDuration = 1600;

const Impact = () => {
  const [counts, setCounts] = useState<number[]>(() => metrics.map(() => 0));
  const hasAnimated = useRef(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    let frameId: number | null = null;

    const startAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const start = performance.now();

      const animate = (timestamp: number) => {
        const progress = Math.min((timestamp - start) / animationDuration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        setCounts(metrics.map((metric) => Math.round(metric.value * eased)));

        if (progress < 1) {
          frameId = requestAnimationFrame(animate);
        } else {
          setCounts(metrics.map((metric) => metric.value));
        }
      };

      frameId = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAnimation();
          }
        });
      },
      { threshold: 0.3 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="impact"
      className="bg-[#0F3D24] py-12 text-white md:py-16"
    >
      <div className="container">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <div className="max-w-md">
            <Eyebrow light>Our impact</Eyebrow>
            <h2 className="text-2xl font-bold !leading-tight sm:text-3xl">
              Impact that compounds
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Each partnership turns discarded devices into community assets and
              climate confidence for young people.
            </p>
          </div>
          <dl className="grid flex-1 grid-cols-3 divide-x divide-white/15 lg:max-w-2xl">
            {metrics.map((metric, index) => (
              <div key={metric.id} className="px-3 text-center sm:px-6">
                <dd className="text-2xl font-semibold tabular-nums sm:text-4xl">
                  {counts[index].toLocaleString()}
                  {metric.suffix ? (
                    <span className="ml-1 text-lg font-semibold text-[#6FD18A] sm:text-2xl">
                      {metric.suffix}
                    </span>
                  ) : null}
                </dd>
                <dt className="mt-1.5 text-xs text-white/70 sm:text-sm">
                  {metric.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Impact;
