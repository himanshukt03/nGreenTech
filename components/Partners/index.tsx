import Image from "next/image";
import Eyebrow from "../Common/Eyebrow";

const partners = [
  {
    id: "isf-junicorn",
    name: "ISF Junicorn",
    tagline:
      "Global innovation program mentoring young founders to scale climate solutions.",
    logo: "/images/logo/junicorn.jpg",
  },
  {
    id: "bia-whitefield",
    name: "Bangalore International Academy, Whitefield",
    tagline:
      "School community rallying students to champion sustainability with nGreenTech.",
    logo: "/images/logo/bangalore-international.png",
  },
  {
    id: "sri-krishna-institute",
    name: "Sri Krishna Institute of Technology, Bengaluru",
    tagline:
      "Engineering talent co-designing e-waste recovery playbooks and outreach.",
    logo: "/images/logo/sri-krishna.png",
  },
];

const Partners = () => {
  return (
    <section id="partners" className="bg-white py-14 md:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <Eyebrow>Partners</Eyebrow>
          <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
            Supporting organizations
          </h2>
          <p className="mt-3 text-base leading-relaxed text-body-color">
            Collaborating with innovative institutions to drive climate action,
            youth leadership and technology-forward solutions.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {partners.map((partner) => (
            <li
              key={partner.id}
              className="flex flex-col items-center rounded-2xl bg-gray-light/60 px-6 py-8 text-center transition hover:bg-gray-light"
            >
              <div className="relative h-36 w-full max-w-[260px] rounded-xl bg-white shadow-one">
                <Image
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  fill
                  className="object-contain p-1.5"
                  sizes="260px"
                />
              </div>
              <h3 className="mt-6 text-lg font-semibold leading-snug text-dark">
                {partner.name}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-body-color">
                {partner.tagline}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Partners;
