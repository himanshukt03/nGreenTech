import { CalendarDays, MapPin } from "lucide-react";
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

  const renderEventRow = (event: EventItem) => {
    const hasVenue = event.location && event.location.toUpperCase() !== "TBD";
    return (
      <article
        key={event.id}
        className="flex flex-col gap-6 rounded-2xl border border-stroke bg-white p-6 shadow-one transition hover:shadow-two sm:flex-row sm:items-start sm:gap-8 sm:p-8"
      >
        {event.image && (
          <div className="relative aspect-[7/8] w-full max-w-[160px] shrink-0 overflow-hidden rounded-xl bg-primary/5">
            <Image
              src={event.image}
              alt={event.imageAlt ?? event.title}
              fill
              className="object-cover"
              sizes="160px"
              priority={event.id === "tedx-youth-2025"}
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              event.badge
                ? "bg-primary text-white"
                : "bg-primary/10 text-primary"
            }`}
          >
            {event.badge ?? "Upcoming"}
          </span>

          <h3 className="mt-4 text-xl font-semibold leading-snug text-dark md:text-2xl">
            {event.title}
          </h3>

          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-dark/70">
            {event.date && (
              <li className="flex items-center gap-2">
                <CalendarDays
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                {event.date}
              </li>
            )}
            {hasVenue && (
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                {event.location}
              </li>
            )}
          </ul>

          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-body-color">
            {event.description}
          </p>
        </div>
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

          <div className="space-y-6">
            {featuredEvents.map(renderEventRow)}
            {dynamicEvents.length > 0 ? (
              dynamicEvents.map(renderEventRow)
            ) : (
              <p className="rounded-2xl border border-stroke bg-white p-6 text-sm text-body-color">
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
