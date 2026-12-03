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

  // One event row: optional poster, date and badge, title, venue, description.
  const renderEventCard = (event: EventItem) => (
    <article
      key={event.id}
      className={`grid gap-5 py-7 first:pt-0 last:pb-0 ${
        event.image ? "sm:grid-cols-[180px_1fr] sm:items-start" : ""
      }`}
    >
      {event.image && (
        <div className="relative aspect-[7/8] w-full max-w-[180px] overflow-hidden rounded-xl bg-primary/5">
          <Image
            src={event.image}
            alt={event.imageAlt ?? event.title}
            fill
            className="object-cover"
            sizes="180px"
            priority={event.id === "tedx-youth-2025"}
          />
        </div>
      )}
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold text-primary">
            {event.badge ?? "Upcoming"}
          </span>
          <span className="text-body-color">·</span>
          <span className="font-medium text-dark/70">{event.date}</span>
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug text-dark md:text-2xl">
          {event.title}
        </h3>
        {event.location && event.location !== "TBD" && (
          <p className="mt-1 text-sm font-medium text-primary/80">
            {event.location}
          </p>
        )}
        <p className="mt-2 text-sm leading-relaxed text-body-color md:text-base">
          {event.description}
        </p>
      </div>
    </article>
  );

  return (
    <section id="events" className="bg-gray-light/60 py-14 md:py-20">
      <div className="container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Key events</Eyebrow>
            <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
              Next activations
            </h2>
          </div>
          <a
            href="/events"
            className="text-sm font-semibold text-primary transition hover:underline"
          >
            View past events →
          </a>
        </div>

        <div className="divide-y divide-stroke">
          {featuredEvents.map(renderEventCard)}
          {dynamicEvents.length > 0 ? (
            dynamicEvents.map(renderEventCard)
          ) : (
            <p className="py-7 text-sm text-body-color">
              More events coming soon. Explore our past events for inspiration
              from the journey so far.
            </p>
          )}
        </div>

        <p className="mt-8 text-sm text-body-color">
          Want to co-host an activation with us?{" "}
          <a
            href="/#contact"
            className="font-semibold text-primary hover:underline"
          >
            Reach out
          </a>{" "}
          and we will help design the programme with your team.
        </p>
      </div>
    </section>
  );
};

export default Events;
