import { ArrowRight, Home } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import BackButton from "@/components/Common/BackButton";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const suggestions = [
  { href: "/about", title: "About us", text: "Who we are and why we started" },
  { href: "/events", title: "Events", text: "Talks, summits and campus drives" },
  { href: "/ngreen-army", title: "nGreenArmy", text: "Meet the young eco-champions" },
  { href: "/green-passport", title: "Green Passport", text: "E-waste credits and field trips for schools" },
  { href: "/partners", title: "Partners", text: "The institutions we work with" },
  { href: "/contact", title: "Contact", text: "Write to us, we reply to everyone" },
];

const NotFound = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-white to-white pb-16 pt-32 md:pb-24 md:pt-44">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-7xl font-bold leading-none tracking-tight text-primary/20 sm:text-8xl">404</p>
          <h1 className="mt-4 text-2xl font-bold text-dark sm:text-3xl">We can&apos;t find that page</h1>
          <p className="mt-3 text-base leading-relaxed text-body-color">
            The link may be old, mistyped, or the page may have moved. Here is where you can go next.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <BackButton className="inline-flex h-10 items-center gap-2 rounded-full border border-stroke bg-white px-5 text-sm font-semibold text-dark transition hover:border-primary hover:text-primary" />
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Home page
            </Link>
          </div>
        </div>

        <ul className="mx-auto mt-12 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group flex h-full items-center justify-between gap-3 rounded-xl border border-stroke bg-white p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-two"
              >
                <span>
                  <span className="block text-sm font-semibold text-dark">{s.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-body-color">{s.text}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-sm text-body-color">
          Still stuck? Write to{" "}
          <a href="mailto:info@ngreentech.org" className="font-medium text-primary hover:underline">
            info@ngreentech.org
          </a>
        </p>
      </div>
    </section>
  );
};

export default NotFound;
