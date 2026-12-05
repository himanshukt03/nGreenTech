import Image from "next/image";
import Eyebrow from "../Common/Eyebrow";

type PastEvent = {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  link?: string;
  image: string;
};

const pastEvents: PastEvent[] = [
  {
    id: "sdg-summit-2025",
    title: "SDG Summit 2025",
    date: "2025",
    location: "Global Forum",
    description: "Recap available on LinkedIn (@ngreentech_org).",
    link: "https://www.linkedin.com/posts/ngreen-tech_ngreentech-sdgsummit2025-visionkarnatakafoundation-activity-7382742388638867456-iwrF",
    image: "/images/events/sgd-summit.jpeg",
  },
  {
    id: "podcast-skit",
    title: "Podcast at SKIT",
    date: "2025",
    location: "SKIT",
    description:
      "Listen in through our LinkedIn posts for session highlights and behind-the-scenes moments.",
    link: "https://www.linkedin.com/company/ngreen-tech/",
    image: "/images/blog/blog-03.jpg",
  },
  {
    id: "singularity-summit-2025",
    title: "Singularity Summit 2025",
    date: "2025",
    location: "Global Innovation Forum",
    description:
      "Students presented circular innovations alongside global futurists.",
    link: "https://www.linkedin.com/posts/ngreen-tech_youthleadership-isfjunicorn-innovation-activity-7370077677908590592-vsdB",
    image: "/images/events/singularity.jpeg",
  },
  {
    id: "christ-university",
    title: "Christ University",
    date: "2025",
    location: "Bengaluru, India",
    description:
      "Guest of Honor address by Nayan Adithya, sharing NGreenTech's youth-led e-waste recycling vision and thanking Christ University leadership and ISF Junicorn mentors for the platform.",
    link: "https://www.linkedin.com/posts/ngreen-tech_ngreentech-sustainability-christuniversity-activity-7365629716189417473-buoE",
    image: "/images/events/christ.jpeg",
  },
  {
    id: "august-fest-2025",
    title: "August Fest 2025",
    date: "2025",
    location: "Hyderabad, India",
    description:
      "Showcased e-waste recovery playbooks to startup founders and investors.",
    link: "https://www.linkedin.com/company/ngreen-tech/",
    image: "/images/hero/Sustainable-cities.jpeg",
  },
  {
    id: "isf-junicorn-texas",
    title: "ISF JUNICORN event at Texas State University",
    date: "2025",
    location: "Texas, USA",
    description:
      "nGreenTech teams collaborated with global peers on circular economy solutions.",
    link: "https://www.linkedin.com/company/ngreen-tech/",
    image: "/images/events/isf.jpg",
  },
];

const PastEvents = () => {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <Eyebrow>Past events</Eyebrow>
          <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
            Where we have shown up
          </h2>
          <p className="mt-3 text-base leading-relaxed text-body-color">
            A snapshot of global summits, campus showcases, and community drives
            our youth squads have powered.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pastEvents.map((event) => (
            <article
              key={event.id}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-stroke bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-two"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {event.date}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="text-xs font-medium text-primary">{event.location}</div>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-dark">{event.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-body-color">
                  {event.description}
                </p>
                {event.link && (
                  <a
                    href={event.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-auto inline-flex w-max items-center gap-1 pt-3 text-[13px] font-semibold text-primary transition hover:gap-1.5"
                  >
                    View highlights <span aria-hidden="true">&rarr;</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default PastEvents;
