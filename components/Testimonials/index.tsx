import { Testimonial } from "@/types/testimonial";
import Eyebrow from "../Common/Eyebrow";

const getTestimonialData = (): Testimonial[] => [
  {
    id: 1,
    name: "Manisha Salian",
    designation: "Social Media Strategist @ SSSUHE",
    content:
      "Congratulations to Nayan and the NGreenTech team! Truly inspiring to see youth leading the way in sustainability. This milestone at SDG Summit 2025 shows how vision and impact have no age limits. Wishing more success to the NGreen Army on their green journey!",
  },
  {
    id: 2,
    name: "J A Chowdary (JA)",
    designation:
      "Founder of ISF & Junicorn 100K | Former Special Chief Secretary & IT Advisor to Chief Minister of Andhra Pradesh",
    content:
      "Inspiring work, Nayan and nGreenTech. Proud to see young Junicorns leading the way in building a cleaner, greener Bharat.",
  },
  {
    id: 3,
    name: "Ramesh VRAM",
    designation:
      "Director - Client Success, Innovation ScaleUp Advisors Pvt Ltd",
    content:
      "nGreenTech what a great initiative to protect our mother earth. Nice to know Nayan, his friends, and school children are driving this transformative initiative.",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="bg-gray-light/60 py-14 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <Eyebrow>Testimonials</Eyebrow>
          <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
            What partners and educators say
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {getTestimonialData().map((t) => {
            const initials = t.name
              .replace(/\(.*?\)/g, "")
              .split(" ")
              .filter(Boolean)
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();
            return (
              <figure
                key={t.id}
                className="flex h-full flex-col rounded-2xl border border-stroke bg-white p-6 shadow-one transition hover:-translate-y-0.5 hover:shadow-two sm:p-7"
              >
                <svg
                  width="28"
                  height="22"
                  viewBox="0 0 28 22"
                  fill="none"
                  aria-hidden="true"
                  className="text-primary/30"
                >
                  <path
                    d="M0 22V13.2C0 5.9 4.1 1.4 10.8 0l1.2 2.6C8.4 3.9 6.6 6 6.4 9.2H11V22H0Zm16 0V13.2C16 5.9 20.1 1.4 26.8 0L28 2.6C24.4 3.9 22.6 6 22.4 9.2H27V22H16Z"
                    fill="currentColor"
                  />
                </svg>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-dark/80">
                  {t.content}
                </blockquote>
                <figcaption className="mt-6 flex min-h-[104px] items-start gap-3 border-t border-stroke pt-5">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-dark">
                      {t.name}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-body-color">
                      {t.designation}
                    </span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
