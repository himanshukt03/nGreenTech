import Image from "next/image";
import Eyebrow from "../Common/Eyebrow";

type AboutSectionOneProps = {
  showVideo?: boolean;
};

const vision = [
  "Environment Protection",
  "Building Future Leaders",
  "Promoting Circular Economy",
];
const mission = [
  "Building 1 Lakh Volunteers",
  "E-Waste Collection Drives",
  "Industrial visits and other engagements for Volunteers",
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
          <div className="max-w-2xl">
            <Eyebrow>Direction</Eyebrow>
            <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
              Our vision and mission
            </h2>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
            {[
              ["Vision", vision],
              ["Mission", mission],
            ].map(([label, items]) => (
              <div key={label as string}>
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                  {label as string}
                </h3>
                <ol className="mt-4 divide-y divide-stroke border-y border-stroke">
                  {(items as string[]).map((item, i) => (
                    <li key={item} className="flex items-start gap-4 py-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                        {i + 1}
                      </span>
                      <span className="pt-1 text-base font-medium leading-snug text-dark">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutSectionOne;
