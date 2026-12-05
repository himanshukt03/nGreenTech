"use client";

import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Landmark,
  School,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Eyebrow from "../Common/Eyebrow";

type Tile = {
  eyebrow: string;
  title: string;
  bulletPoints: string[];
  ctaLabel: string;
  href: string;
  Icon: LucideIcon;
};

const tiles: Tile[] = [
  {
    eyebrow: "Volunteer team",
    title: "Help us make the planet greener.",
    bulletPoints: [
      "Lead e-waste drives, awareness campaigns, and research missions.",
      "Access training, toolkits, and squads shaped around your strengths.",
      "Earn recognition as an nGreenTech ambassador in your community.",
    ],
    ctaLabel: "Join our team",
    href: "/join-our-team",
    Icon: Users,
  },
  {
    eyebrow: "Corporate & industry",
    title: "Advance your sustainability and EPR goals.",
    bulletPoints: [
      "Collaborate with NGreenTech to achieve your sustainability and EPR goals.",
      "Support formal e-waste recycling through CSR-driven initiatives.",
      "Partner in awareness campaigns, youth programs, and green innovation projects.",
      "Access verified recycling data, impact reports, and carbon credit insights.",
      "Be recognized as an nGreenTech Sustainability Partner driving responsible change.",
    ],
    ctaLabel: "Partner with us",
    href: "/partner-with-us?type=organization",
    Icon: Building2,
  },
  {
    eyebrow: "Institutional partners",
    title: "Empower changemakers in your campus.",
    bulletPoints: [
      "Join hands with NGreenTech to empower young changemakers in your institution.",
      "Host e-waste collection drives and sustainability workshops.",
      "Collaborate on awareness programs, research, and innovation projects.",
      "Access NGreenTech's resources, training, and recognition framework.",
      "Become a certified nGreenTech Institutional Partner championing responsible recycling.",
    ],
    ctaLabel: "Explore partnership",
    href: "/partner-with-us?type=institution",
    Icon: School,
  },
  {
    eyebrow: "Government & policy",
    title: "Build large-scale circular economy impact.",
    bulletPoints: [
      "Collaborate with NGreenTech to advance national sustainability and circular economy goals.",
      "Enable large-scale e-waste management programs through youth and community engagement.",
      "Support awareness drives, data collection, and recycling initiatives aligned with EPR policies.",
      "Co-develop frameworks for critical mineral recovery and formal recycling systems.",
      "Be a Strategic Government Partner with NGreenTech - building a cleaner, greener India.",
    ],
    ctaLabel: "Connect with us",
    href: "/partner-with-us?type=government",
    Icon: Landmark,
  },
];

const JoinUs = () => {
  return (
    <section id="join-us" className="bg-gray-light/60 py-14 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <Eyebrow>Ways to join</Eyebrow>
          <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
            Choose how you want to take part
          </h2>
          <p className="mt-3 text-base leading-relaxed text-body-color">
            Whether you are an institution designing sustainability blueprints
            or an individual pledging personal action, we are ready to co-create
            with you.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-4 md:grid-cols-2">
          {tiles.map((tile) => (
            <JoinTile key={tile.eyebrow} {...tile} />
          ))}
        </div>
      </div>
    </section>
  );
};

const JoinTile = ({
  eyebrow,
  title,
  bulletPoints,
  ctaLabel,
  href,
  Icon,
}: Tile) => {
  const [open, setOpen] = useState(false);
  return (
    <article className="rounded-2xl border border-stroke bg-white transition hover:border-primary/30 hover:shadow-two">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 rounded-2xl p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-primary">{eyebrow}</span>
          <span className="mt-0.5 block text-base font-semibold leading-snug text-dark sm:text-lg">
            {title}
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-body-color transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <ul className="space-y-2 px-5 pb-4 text-[13px] leading-relaxed text-body-color sm:pl-[76px]">
            {bulletPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="px-5 pb-5 sm:pl-[76px]">
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-primary/90"
        >
          {ctaLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};

export default JoinUs;
