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

        <ul className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {partners.map((partner) => (
            <li key={partner.id} className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-light">
                <Image
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  fill
                  className="object-contain p-1"
                  sizes="80px"
                />
              </div>
              <div>
                <p className="text-sm font-semibold leading-snug text-dark">
                  {partner.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-body-color">
                  {partner.tagline}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Partners;
