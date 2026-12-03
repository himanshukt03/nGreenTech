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

        <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {getTestimonialData().map((t) => (
            <figure key={t.id} className="border-l-2 border-primary/40 pl-5">
              <blockquote className="text-sm leading-relaxed text-dark/80">
                &ldquo;{t.content}&rdquo;
              </blockquote>
              <figcaption className="mt-4">
                <span className="block text-sm font-semibold text-dark">
                  {t.name}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-body-color">
                  {t.designation}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
