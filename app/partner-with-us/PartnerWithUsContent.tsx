"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PageHero from "@/components/Common/PageHero";
import PartnerForm from "@/components/JoinUs/PartnerForm";

type PartnerFormVariant = "institution" | "organization" | "government";

type FormTab = {
  value: PartnerFormVariant;
  label: string;
  summary: string;
};

const formTabs: FormTab[] = [
  {
    value: "institution",
    label: "Educational Institutions",
    summary:
      "Empower students with hands-on sustainability missions, e-waste drives, and leadership training.",
  },
  {
    value: "organization",
    label: "Organizations & Industries",
    summary:
      "Align CSR, EPR, and employee engagement goals with measurable climate impact.",
  },
  {
    value: "government",
    label: "Government & Policy",
    summary:
      "Co-develop large-scale awareness, policy, and youth programmes across regions.",
  },
];

const PartnerWithUsContent = () => {
  const [activeVariant, setActiveVariant] =
    useState<PartnerFormVariant>("institution");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");

    if (type === "organization" || type === "government") {
      setActiveVariant(type);
    }
  }, []);

  const handleSelect = useCallback((nextVariant: PartnerFormVariant) => {
    setActiveVariant(nextVariant);

    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (nextVariant === "institution") {
      params.delete("type");
    } else {
      params.set("type", nextVariant);
    }

    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const activeTab =
    formTabs.find((tab) => tab.value === activeVariant) ?? formTabs[0];

  return (
    <>
      <PageHero
        eyebrow="Partnerships"
        title="Partner with nGreenTech"
        description="Institutions, companies and governments: co-create measurable, youth-led climate impact with us."
        image="/images/hero/Partnershipsjpeg.jpeg"
      />

      <section className="bg-gray-light/60 py-14 md:py-20">
        <div className="container max-w-5xl">
          <div
            className="mb-4 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Partner form type"
          >
            {formTabs.map((tab) => {
              const isActive = tab.value === activeTab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(tab.value)}
                  className={`inline-flex items-center rounded-full border px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                    isActive
                      ? "border-primary bg-primary text-white shadow-btn"
                      : "border-stroke bg-white text-dark/80 hover:border-primary hover:text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <p className="mb-8 max-w-2xl text-base leading-relaxed text-body-color">
            {activeTab.summary}
          </p>

          <PartnerForm key={activeTab.value} variant={activeTab.value} />

          <p className="mt-10 text-center text-sm text-body-color">
            Want to volunteer as an individual instead?{" "}
            <Link
              href="/join-our-team"
              className="font-semibold text-primary hover:underline"
            >
              Head to the volunteer form
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
};

export default PartnerWithUsContent;
