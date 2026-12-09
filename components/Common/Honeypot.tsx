"use client";

import { useEffect, useRef } from "react";

const LIMITS: Record<string, number> = { email: 160, tel: 20, url: 300, text: 300, search: 300, number: 12 };

/**
 * Spam trap plus input limits, dropped into the top of a form.
 *  - The trap is an input real visitors never see or reach (off-screen, skipped by keyboard and screen readers) but form-filling
 *    bots usually fill in. Submit handlers drop any submission where it has a value (see `looksLikeBot` in lib/utils).
 *  - Every text field and text area in the same form that has no maxLength of its own gets a sensible cap, so nobody can paste in
 *    megabytes of text.
 */
const Honeypot = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((el) => {
      if (el.name === "homepage" || el.maxLength > 0) return;
      if (el instanceof HTMLTextAreaElement) el.maxLength = 2000;
      else if (el.type in LIMITS) el.maxLength = LIMITS[el.type];
    });
  }, []);

  return (
    <div ref={ref} aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Leave this field empty
        <input type="text" name="homepage" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
};

export default Honeypot;
