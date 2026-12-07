"use client";

import { getImagePath } from "@/lib/utils";
import { LeaderRow } from "@/lib/googleSheets";
import Image from "next/image";
import { useState } from "react";
import Eyebrow from "../Common/Eyebrow";

type Member = {
  id: string;
  name: string;
  role: string;
  grade: string;
  school: string;
  location?: string;
  phone?: string;
  email?: string;
  summary: string;
  image?: string;
};

type NGreenArmyProps = {
  leaderboard?: LeaderRow[];
};

const members: Member[] = [
  {
    id: "nayan-adithya",
    name: "Nayan Adithya Tangutooru",
    role: "Founder",
    grade: "Grade V",
    school: "Bangalore International Academy, Bengaluru",
    phone: "7730041280",
    email: "tnayanadithya@gmail.com",
    summary: "Phone: 7730041280 | Email: tnayanadithya@gmail.com",
    image: getImagePath("/images/about/nayan_adithya.jpg"),
  },
  {
    id: "utkarsh",
    name: "Utkarsh",
    role: "Member",
    grade: "Grade VI",
    school: "Chrysalis High, Bengaluru",
    summary: "Member",
    image: getImagePath("/images/about/utkarsh.webp"),
  },
  {
    id: "praneesh",
    name: "Praneesh",
    role: "Member",
    grade: "Grade VII",
    school: "Whitefield Global School, Bengaluru",
    summary: "Member",
    image: getImagePath("/images/about/pranish.webp"),
  },
  {
    id: "aaradhya",
    name: "Aaradhya Chappali",
    role: "Member",
    grade: "Grade V",
    school: "AHPS, Bengaluru",
    summary: "Member",
    image: getImagePath("/images/about/aaradhya.webp"),
  },
  {
    id: "joshith",
    name: "Joshith Eswar",
    role: "Member",
    grade: "Grade V",
    school: "Maria Public School, Guwahati, Assam",
    summary: "Member",
    image: getImagePath("/images/about/joshith-eswar.webp"),
  },
  {
    id: "aadya",
    name: "Aadya",
    role: "Member",
    grade: "Grade V",
    school: "Maria Public School, Guwahati, Assam",
    summary: "Member",
    image: getImagePath("/images/about/aadya.jpg"),
  },
  {
    id: "suhit",
    name: "Suhit",
    role: "Member",
    grade: "Grade V",
    school: "Gopalan International School, Bengaluru",
    summary: "Member",
    image: getImagePath("/images/about/suhit.jpeg"),
  },
  {
    id: "vynavi",
    name: "Vynavi",
    role: "Member",
    grade: "Grade VI",
    school: "Samashti International School, Hyderabad",
    summary: "Member",
    image: getImagePath("/images/about/Vynavi.jpg"),
  },
  {
    id: "adarsh-rathi",
    name: "Adarsh Rathi",
    role: "Member",
    grade: "Grade V",
    school: "Bangalore International Academy",
    summary: "Member",
  },
  // Nandhan removed as requested
];

// Fallback static leaderboard data
const staticLeaderboard: LeaderRow[] = [
  { position: 1, name: "Suhit", kgs: 16, points: 160 },
  { position: 2, name: "Aaradhya", kgs: 15, points: 150 },
  { position: 3, name: "Praneesh", kgs: 10, points: 100 },
  { position: 4, name: "Utkarsh", kgs: 5, points: 50 },
];

const NGreenArmy = ({ leaderboard: sheetLeaderboard }: NGreenArmyProps) => {
  const [activeMember, setActiveMember] = useState<Member | null>(null);

  // Use Google Sheets data if available, otherwise fallback to static
  const leaderboard =
    sheetLeaderboard && sheetLeaderboard.length > 0
      ? sheetLeaderboard
      : staticLeaderboard;
  const maxPoints = Math.max(
    ...leaderboard.map((leader) => leader.points || 0),
    1,
  );
  const initials = (name: string) =>
    name
      .split(" ")
      .map((word) => word[0] ?? "")
      .join("")
      .slice(0, 2);

  return (
    <>
      {/* Squad */}
      <section className="bg-white py-14 md:py-20">
        <div className="container">
          <div className="max-w-2xl">
            <Eyebrow>The squad</Eyebrow>
            <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
              Meet the nGreenArmy
            </h2>
            <p className="mt-3 text-base leading-relaxed text-body-color">
              Youth captains, storytellers and coaches who make climate-positive
              living a team sport.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
            {members.map((member) => (
              <li key={member.id} className="group">
                <button
                  type="button"
                  onClick={() => setActiveMember(member)}
                  className="block w-full text-left outline-none"
                  aria-label={`View profile of ${member.name}`}
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-primary/5">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                        sizes="(min-width: 1280px) 220px, (min-width: 768px) 30vw, 45vw"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-3xl font-semibold text-primary/70">
                        {initials(member.name)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-semibold leading-snug text-dark transition group-hover:text-primary">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {member.role}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-body-color">
                    {member.grade} · {member.school}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Leaderboard */}
      <section className="bg-gray-light/60 py-14 md:py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Leaderboard</Eyebrow>
              <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
                Top climate champions
              </h2>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Updated weekly
            </span>
          </div>

          <ol className="mt-8 divide-y divide-stroke overflow-hidden rounded-2xl border border-stroke bg-white shadow-one">
            {leaderboard.map((leader, idx) => {
              const rank = leader.position || idx + 1;
              const progress = Math.round(
                ((leader.points || 0) / maxPoints) * 100,
              );
              const isTopThree = rank <= 3;
              return (
                <li
                  key={`leader-${leader.name}-${idx}`}
                  className="flex items-center gap-4 px-5 py-5 sm:gap-6 sm:px-8"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      isTopThree
                        ? "bg-primary text-white"
                        : "bg-gray-light text-dark/70"
                    }`}
                  >
                    {rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-base font-semibold text-dark">
                        {leader.name}
                      </p>
                      <p className="shrink-0 text-sm text-body-color">
                        {leader.kgs ?? 0} kg
                      </p>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-primary/10">
                      <div
                        className={`h-full rounded-full ${isTopThree ? "bg-primary" : "bg-primary/60"}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <p className="w-16 shrink-0 text-right text-sm font-semibold text-primary sm:w-20">
                    {leader.points ?? 0} pts
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {activeMember && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 px-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeMember.name} profile`}
          onClick={() => setActiveMember(null)}
        >
          <div
            className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-two sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveMember(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-stroke text-lg text-dark transition hover:bg-gray-light"
              aria-label="Close member details"
            >
              <span aria-hidden="true">×</span>
            </button>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl bg-primary/5">
                {activeMember.image ? (
                  <Image
                    src={activeMember.image}
                    alt={activeMember.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-3xl font-semibold text-primary/70">
                    {initials(activeMember.name)}
                  </span>
                )}
              </div>
              <div className="pr-8">
                <h3 className="text-2xl font-semibold text-dark">
                  {activeMember.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-primary">
                  {activeMember.role}
                </p>
                <p className="mt-3 text-sm text-body-color">
                  {activeMember.grade} · {activeMember.school}
                </p>
                {activeMember.location && (
                  <p className="text-sm text-body-color">
                    {activeMember.location}
                  </p>
                )}
                {activeMember.phone && (
                  <p className="mt-3 text-sm text-body-color">
                    <span className="font-semibold text-dark">Phone:</span>{" "}
                    <a
                      href={`tel:${activeMember.phone}`}
                      className="text-primary hover:underline"
                    >
                      {activeMember.phone}
                    </a>
                  </p>
                )}
                {activeMember.email && (
                  <p className="text-sm text-body-color">
                    <span className="font-semibold text-dark">Email:</span>{" "}
                    <a
                      href={`mailto:${activeMember.email}`}
                      className="text-primary hover:underline"
                    >
                      {activeMember.email}
                    </a>
                  </p>
                )}
              </div>
            </div>
            <p className="mt-6 rounded-xl bg-primary/5 px-5 py-4 text-sm leading-relaxed text-body-color">
              {activeMember.summary}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default NGreenArmy;
