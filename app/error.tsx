"use client";

import { Home, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

/** Shown if something breaks while a page is loading or running. The visitor can retry or go home instead of seeing a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[70vh] items-center bg-gradient-to-b from-primary/5 via-white to-white px-4 pb-16 pt-32">
      <div className="mx-auto max-w-lg text-center">
        <p className="text-sm font-semibold text-primary">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-bold text-dark sm:text-3xl">We hit a problem loading this page</h1>
        <p className="mt-3 text-base leading-relaxed text-body-color">
          This is on our side. Please try again, and if it keeps happening write to{" "}
          <a href="mailto:info@ngreentech.org" className="font-medium text-primary hover:underline">
            info@ngreentech.org
          </a>
          .
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-stroke bg-white px-5 text-sm font-semibold text-dark transition hover:border-primary hover:text-primary"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Home page
          </Link>
        </div>
      </div>
    </section>
  );
}
