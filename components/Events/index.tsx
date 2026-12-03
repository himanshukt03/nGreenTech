import { getImagePath } from "@/lib/utils";
import { EventRow } from "@/lib/googleSheets";
import Image from "next/image";
import Eyebrow from "../Common/Eyebrow";

type EventItem = {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  badge?: string;
  image?: string;
  imageAlt?: string;
};

// Static featured events (always shown)
const featuredEvents: EventItem[] = [
  {
    id: "tedx-youth-2025",
    title: "TEDx Youth Talk by Nayan Adithya",
    date: "19 November 2025",
    location: "TBD",
    description:
      "Nayan Adithya presents a youth-led perspective on climate action and circular economies.",
    badge: "Featured",
    image: getImagePath("/images/events/nayan-tedx.jpeg"),
    imageAlt: "TEDx Youth Talk by Nayan Adithya banner",
  },
];

// Static fallback when Google Sheets data is unavailable
const staticUpcomingEvents: EventItem[] = [
  {
    id: "ksit-talk-2025",
    title: "My Story — Motivational Talk by Nayan Adithya",
    date: "22 November 2025",
    location: "KSIT (Sri Krishna Institute of Technology), Bengaluru",
    description:
      "An inspiring session for engineering students on youth leadership and sustainable innovation.",
  },
];

type EventsProps = {
  /** Events from Google Sheets (optional). Falls back to static data if empty/undefined */
  sheetEvents?: EventRow[];
};

const Events = ({ sheetEvents }: EventsProps) => {
  // Dynamic events: use Google Sheets data if provided and non-empty, otherwise fall back to static
  const dynamicEvents: EventItem[] =
    sheetEvents && sheetEvents.length > 0
      ? sheetEvents.map((e) => ({
          id: e.id || String(Math.random()),
          title: e.title || "",
          date: e.date || "",
          location: e.location || "",
          description: e.description || "",
        }))
      : staticUpcomingEvents;

  // "19 November 2025" -> { day: "19", month: "Nov", year: "2025" }. Returns null for other formats.
  const parseDate = (value: string) => {
    const m = /^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/.exec(value.trim());
    return m ? { day: m[1], month: m[2].slice(0, 3), year: m[3] } : null;
  };

  const renderEventRow = (event: EventItem) => {
    const d = parseDate(event.date);
    const hasVenue = event.location && event.location.toUpperCase() !== "TBD";
    return (
      <article
        key={event.id}
        className="group flex gap-5 py-7 first:pt-0 last:pb-0 sm:gap-7"
      >
        {/* Date tile */}
        <div className="w-14 shrink-0 text-center sm:w-16">
          {d ? (
            <div className="overflow-hidden rounded-xl bg-white shadow-one ring-1 ring-stroke">
              <div className="bg-primary py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                {d.month}
              </div>
              <div className="py-1.5 text-2xl font-bold leading-none text-dark sm:text-3xl">
                {d.day}
              </div>
              <div className="pb-1.5 text-[11px] text-body-color">{d.year}</div>
            </div>
          ) : (
            <div className="rounded-xl bg-white px-1 py-3 text-xs font-semibold text-dark shadow-one ring-1 ring-stroke">
              {event.date || "Soon"}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                event.badge
                  ? "bg-primary text-white"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {event.badge ?? "Upcoming"}
            </span>
            {hasVenue && (
              <span className="text-sm text-body-color">{event.location}</span>
            )}
          </div>
          <h3 className="mt-2 text-xl font-semibold leading-snug text-dark md:text-[22px]">
            {event.title}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-body-color md:text-base">
            {event.description}
          </p>
        </div>

        {/* Poster */}
        {event.image && (
          <div className="relative hidden aspect-[7/8] w-28 shrink-0 self-start overflow-hidden rounded-xl bg-primary/5 shadow-two sm:block md:w-32">
            <Image
              src={event.image}
              alt={event.imageAlt ?? event.title}
              fill
              className="object-cover"
              sizes="128px"
              priority={event.id === "tedx-youth-2025"}
            />
          </div>
        )}
      </article>
    );
  };

  return (
    <section id="events" className="bg-gray-light/60 py-14 md:py-20">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Key events</Eyebrow>
            <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
              Next activations
            </h2>
            <p className="mt-4 text-base leading-relaxed text-body-color">
              Talks, summits and student-led drives where nGreenTech shows up.
              Want to co-host one with us? We will help design the programme
              with your team.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="/events"
                className="inline-flex items-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
              >
                View past events
              </a>
              <a
                href="/#contact"
                className="inline-flex items-center rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5"
              >
                Co-host with us
              </a>
            </div>
          </div>

          <div className="divide-y divide-stroke">
            {featuredEvents.map(renderEventRow)}
            {dynamicEvents.length > 0 ? (
              dynamicEvents.map(renderEventRow)
            ) : (
              <p className="py-7 text-sm text-body-color">
                More events coming soon. Explore our past events for inspiration
                from the journey so far.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Events;
