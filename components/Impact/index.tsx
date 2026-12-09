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

const Impact = ({ tone = "dark" }: { tone?: "dark" | "light" }) => {
  const light = tone === "light";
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
      className={`py-12 md:py-16 ${light ? "bg-white text-dark" : "bg-[#1D2430] text-white"}`}
    >
      <div className="container">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <div className="max-w-md">
            <Eyebrow light={!light}>Our impact</Eyebrow>
            <h2 className="text-2xl font-bold !leading-tight sm:text-3xl">
              Impact that compounds
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed ${light ? "text-body-color" : "text-white/70"}`}
            >
              Each partnership turns discarded devices into community assets and
              climate confidence for young people.
            </p>
          </div>
          <dl
            className={`grid flex-1 grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:max-w-2xl ${light ? "divide-stroke" : "divide-white/15"}`}
          >
            {metrics.map((metric, index) => (
              <div
                key={metric.id}
                className="flex flex-row-reverse items-baseline justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:block sm:px-6 sm:py-0 sm:text-center"
              >
                <dd className="whitespace-nowrap text-3xl font-semibold tabular-nums sm:text-4xl">
                  {counts[index].toLocaleString()}
                  {metric.suffix ? (
                    <span
                      className={`ml-1 text-lg font-semibold sm:text-2xl ${light ? "text-primary" : "text-[#6FD18A]"}`}
                    >
                      {metric.suffix}
                    </span>
                  ) : null}
                </dd>
                <dt
                  className={`text-sm sm:mt-1.5 ${light ? "text-body-color" : "text-white/70"}`}
                >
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
