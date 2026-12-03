import Image from "next/image";
import Link from "next/link";
import Eyebrow from "./Eyebrow";

type Action = {
  label: string;
  href: string;
};

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description: string;
  /** Optional background photo, shown softly behind the text. */
  image?: string;
  actions?: Action[];
};

/**
 * Shared hero for inner pages. Same container and left edge as the page content,
 * dark-green like the home page "Impact" band, with a breadcrumb back to Home.
 */
const PageHero = ({
  eyebrow,
  title,
  description,
  image,
  actions = [],
}: PageHeroProps) => {
  return (
    <section className="relative overflow-hidden bg-[#0F3D24] pb-14 pt-32 text-white md:pb-20 md:pt-40">
      {image && (
        <div
          className="absolute inset-y-0 right-0 w-full md:w-[62%]"
          aria-hidden="true"
        >
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 62vw, 100vw"
            className="object-cover object-[center_28%]"
          />
          {/* Fade from the solid green behind the text into the photo */}
          <div className="absolute inset-0 hidden bg-gradient-to-r from-[#0F3D24] via-[#0F3D24]/45 via-25% to-transparent to-65% md:block" />
          {/* On small screens the text spans the full width, so keep the photo subtle */}
          <div className="absolute inset-0 bg-[#0F3D24]/70 md:hidden" />
        </div>
      )}

      <div className="container relative z-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-white/70"
        >
          <Link href="/" className="transition hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{title}</span>
        </nav>

        <div className="max-w-3xl">
          {eyebrow && <Eyebrow light>{eyebrow}</Eyebrow>}
          <h1 className="text-3xl font-bold !leading-tight sm:text-4xl md:text-5xl">
            {title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 md:text-lg">
            {description}
          </p>
          {actions.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {actions.map((action, i) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={
                    i === 0
                      ? "inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
                      : "inline-flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  }
                >
                  {action.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PageHero;
