import Link from "next/link";
import Eyebrow from "../Common/Eyebrow";

const HomeAbout = () => {
  return (
    <section id="about" className="bg-white py-14 md:py-20">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>About nGreenTech</Eyebrow>
            <h2 className="text-3xl font-bold !leading-tight text-black sm:text-4xl">
              A youth-led climate movement, founded by children
            </h2>
            <p className="mt-5 text-base leading-relaxed text-body-color">
              We help students design joyful sustainability missions like
              e-waste drives and neighbourhood plantations, giving them a
              platform to grow as confident, impact-first leaders.
            </p>
            <p className="mt-4 text-base leading-relaxed text-body-color">
              Environmental education, circular economy projects and mentorship
              come together so purpose-driven ideas can scale from classrooms to
              communities. From zero-waste challenges to safe e-waste recovery,
              students see the full lifecycle of impact.
            </p>
            <p className="mt-6 border-l-2 border-primary pl-4 text-base font-semibold text-dark">
              Mini leaders. Mega mission.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/join-us"
                className="inline-flex items-center rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
              >
                Explore how to join
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center rounded-full border border-primary px-7 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5"
              >
                Our story
              </Link>
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-two">
            <iframe
              src="https://www.youtube.com/embed/ApniMHLPgLo"
              title="nGreenTech founder message"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;
