import {
  Eye,
  Factory,
  GraduationCap,
  Leaf,
  Recycle,
  Target,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Eyebrow from "../Common/Eyebrow";

type AboutSectionOneProps = {
  showVideo?: boolean;
};

type Point = { text: string; Icon: LucideIcon };

const vision: Point[] = [
  { text: "Environment Protection", Icon: Leaf },
  { text: "Building Future Leaders", Icon: GraduationCap },
  { text: "Promoting Circular Economy", Icon: Recycle },
];
const mission: Point[] = [
  { text: "Building 1 Lakh Volunteers", Icon: Users },
  { text: "E-Waste Collection Drives", Icon: Truck },
  {
    text: "Industrial visits and other engagements for Volunteers",
    Icon: Factory,
  },
];

const AboutSectionOne = ({ showVideo = true }: AboutSectionOneProps) => {
  return (
    <>
      {/* Founder */}
      <section id="about" className="bg-white py-14 md:py-20">
        <div className="container">
          <div
            className={`grid items-center gap-10 lg:gap-16 ${
              showVideo
                ? "lg:grid-cols-[1.2fr_0.8fr]"
                : "lg:grid-cols-[1fr_auto]"
            }`}
          >
            <div className="order-2 lg:order-1">
              <Eyebrow>Our founder</Eyebrow>
              <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
                Nayan Adithya Tangutooru
              </h2>
              <p className="mt-2 text-sm font-semibold text-primary">
                Founder &amp; CEO, nGreenTech
              </p>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-body-color">
                <p>
                  Nayan Adithya Tangutooru, a 10-year-old student of Bangalore
                  International Academy, is the Founder &amp; CEO of nGreenTech.
                  With a vision far beyond his age, he started nGreenTech to
                  empower children to collect and recycle e-waste responsibly.
                </p>
                <p>
                  Nayan has shared his ideas on global platforms, including a
                  presentation at Texas State University, USA, where he
                  impressed audiences with his clarity, passion, and commitment.
                  Under his leadership, nGreenTech has grown into a movement
                  that nurtures youth leadership, sustainability, and
                  innovation—proving that age is no barrier to making a global
                  impact.
                </p>
              </div>
            </div>

            <figure className="order-1 mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl bg-primary/5 shadow-two sm:max-w-[320px] lg:order-2 lg:mx-0">
              <Image
                src="/images/about/nayan_adithya.jpg"
                alt="Portrait of Nayan Adithya Tangutooru"
                width={320}
                height={400}
                className="aspect-[4/5] w-full object-cover"
                sizes="(min-width: 640px) 320px, 280px"
                priority
              />
            </figure>
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="bg-gray-light/60 py-14 md:py-20">
        <div className="container">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Vision */}
            <article className="relative overflow-hidden rounded-3xl bg-[#0F3D24] p-8 text-white md:p-10">
              <Eye
                className="pointer-events-none absolute -bottom-10 -right-8 h-56 w-56 text-white/[0.06]"
                strokeWidth={1}
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#6FD18A]">
                    <Eye className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-bold sm:text-3xl">
                      Our vision
                    </h2>
                    <p className="text-sm text-white/70">
                      What we are working towards
                    </p>
                  </div>
                </div>
                <ul className="mt-8 space-y-3">
                  {vision.map(({ text, Icon }) => (
                    <li
                      key={text}
                      className="flex items-center gap-4 rounded-2xl bg-white/[0.07] px-4 py-4 transition hover:bg-white/[0.12]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#6FD18A]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-base font-medium leading-snug sm:text-lg">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Mission */}
            <article className="relative overflow-hidden rounded-3xl border border-stroke bg-white p-8 shadow-one md:p-10">
              <Target
                className="pointer-events-none absolute -bottom-10 -right-8 h-56 w-56 text-primary/[0.06]"
                strokeWidth={1}
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Target className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-bold text-dark sm:text-3xl">
                      Our mission
                    </h2>
                    <p className="text-sm text-body-color">How we get there</p>
                  </div>
                </div>
                <ul className="mt-8 space-y-3">
                  {mission.map(({ text, Icon }) => (
                    <li
                      key={text}
                      className="flex items-center gap-4 rounded-2xl bg-gray-light/70 px-4 py-4 transition hover:bg-primary/[0.07]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-base font-medium leading-snug text-dark sm:text-lg">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutSectionOne;
