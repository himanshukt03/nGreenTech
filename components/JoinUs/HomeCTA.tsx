import Link from "next/link";

const HomeCTA = () => {
  return (
    <section id="join-us" className="bg-primary/5 py-12 md:py-14">
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold !leading-tight text-black sm:text-3xl">
              Join the movement
            </h2>
            <p className="mt-2 text-base leading-relaxed text-body-color">
              Tap into nGreenTech&apos;s network of volunteers, institutions, industries and
              government allies championing circular innovation.
            </p>
          </div>
          <Link
            href="/join-us"
            className="inline-flex shrink-0 items-center rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
          >
            Explore how to join
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeCTA;
