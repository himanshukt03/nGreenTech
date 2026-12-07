"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Slide = {
  id: string;
  /** Short label shown above the title, e.g. "SDG 4". */
  tag: string;
  /** Title; the last word is highlighted. */
  title: string;
  description: string;
  image: string;
  /** CSS object-position, to keep the important part of the photo in view when the banner crops it. */
  position?: string;
  /** Skip the slow zoom, which would magnify (and soften) a photo that is already small. */
  still?: boolean;
  /** Optional slide-specific buttons; the first is the filled one. Defaults to Join the movement / Explore our story. */
  actions?: { label: string; href: string }[];
};

const slides: Slide[] = [
  {
    id: "green-passport",
    tag: "New: Green Passport",
    title: "Turn e-waste into field trips",
    description:
      "Students earn nGreen Credits for every kilogram of e-waste they collect, then unlock visits to real workplaces. Registrations are open for schools and host institutions.",
    image: "/images/hero/green-passport.webp",
    position: "50% 36%",
    still: true,
    actions: [
      { label: "Register now", href: "/green-passport#register" },
      { label: "How it works", href: "/green-passport#how" },
    ],
  },
  {
    id: "sdg-4",
    tag: "SDG 4",
    title: "Quality Education",
    description:
      "Promoting environmental education and leadership skills in students.",
    image: "/images/hero/education.jpg",
  },
  {
    id: "sdg-8",
    tag: "SDG 8",
    title: "Decent Work & Economic Growth",
    description:
      "Advancing green entrepreneurship and innovation for young leaders.",
    image: "/images/hero/decent-work.jpg",
  },
  {
    id: "sdg-11",
    tag: "SDG 11",
    title: "Sustainable Cities & Communities",
    description:
      "Building e-waste solutions with neighbourhoods and civic bodies.",
    image: "/images/hero/Sustainable-cities.jpeg",
  },
  {
    id: "sdg-12",
    tag: "SDG 12",
    title: "Responsible Consumption & Production",
    description: "Scaling formal recycling and circular economy practices.",
    image: "/images/hero/consumption.jpg",
  },
  {
    id: "sdg-13",
    tag: "SDG 13",
    title: "Climate Action",
    description:
      "Cutting emissions through safe and traceable e-waste recovery.",
    image: "/images/hero/climate-action.jpg",
  },
  {
    id: "sdg-17",
    tag: "SDG 17",
    title: "Partnerships for the Goals",
    description:
      "Collaborating with schools, industries, and NGOs to amplify impact.",
    image: "/images/hero/Partnershipsjpeg.jpeg",
  },
];

const AUTOPLAY_MS = 7000;

/** Renders a title with its last word highlighted. */
const AccentTitle = ({ title }: { title: string }) => {
  const i = title.lastIndexOf(" ");
  if (i === -1) return <span className="text-[#6FD18A]">{title}</span>;
  return (
    <>
      {title.slice(0, i + 1)}
      <span className="text-[#6FD18A]">{title.slice(i + 1)}</span>
    </>
  );
};

const Hero = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const go = useCallback(
    (index: number) => setActive((index + slides.length) % slides.length),
    [],
  );

  useEffect(() => {
    if (reducedMotion || paused) return undefined;
    const timer = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, reducedMotion, go]);

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label="nGreenTech focus areas"
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-neutral-900 pt-[76px]"
      onPointerEnter={(e) => e.pointerType !== "touch" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType !== "touch" && setPaused(false)}
    >
      {/* Photos */}
      <div className="absolute inset-0">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            aria-hidden={index !== active}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              style={slide.position ? { objectPosition: slide.position } : undefined}
              className={`object-cover ${slide.still ? "" : "[transition-duration:8000ms] transition-transform ease-out"} ${
                index === active && !slide.still ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        ))}
        {/* Gradient scrims: dark at the bottom for the text, lighter towards the top */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 via-40% to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent" />
      </div>

      {/* Text */}
      <div className="container relative z-10 flex h-full flex-col justify-end pb-16 sm:pb-20 md:pb-24">
        <div className="relative min-h-[236px] sm:min-h-[250px]">
          {slides.map((slide, index) => {
            const isActive = index === active;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-x-0 bottom-0 max-w-3xl transition-all duration-700 ease-out ${
                  isActive
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-4 opacity-0"
                }`}
              >
                <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white backdrop-blur sm:px-3 sm:py-1 sm:text-xs">
                  {slide.tag}
                </span>
                <h1 className="mt-3 text-[25px] font-bold !leading-[1.15] tracking-tight text-white sm:mt-4 sm:text-4xl md:text-5xl">
                  <AccentTitle title={slide.title} />
                </h1>
                <p className="mt-2.5 max-w-xl text-[14px] leading-relaxed text-white/80 sm:mt-4 sm:text-base md:text-lg">
                  {slide.description}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <Link
                    href={slide.actions?.[0]?.href ?? "/join-us"}
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-3 text-[13px] font-semibold text-white shadow-btn transition hover:bg-primary/90 sm:h-11 sm:gap-2 sm:px-6 sm:text-sm"
                  >
                    {slide.actions?.[0]?.label ?? "Join the movement"}
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href={slide.actions?.[1]?.href ?? "/about"}
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full border border-white/50 bg-white/5 px-3 text-[13px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 sm:h-11 sm:px-6 sm:text-sm"
                  >
                    {slide.actions?.[1]?.label ?? "Explore our story"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls: tucked into the bottom-right corner so they stay out of the way */}
      <div className="absolute bottom-6 right-4 z-20 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8 xl:right-10">
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Choose slide"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show ${slide.tag}: ${slide.title}`}
              onClick={() => go(index)}
              className="group flex h-4 items-center"
            >
              <span
                className={`block h-1 rounded-full transition-all duration-300 ${
                  index === active
                    ? "w-5 bg-white/90"
                    : "w-1 bg-white/40 group-hover:bg-white/70"
                }`}
              />
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label="Previous slide"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label="Next slide"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
