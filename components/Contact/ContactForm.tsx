"use client";

import { Loader2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import Honeypot from "@/components/Common/Honeypot";
import { SuccessMark, rise } from "@/components/gp/success-mark";

const TOPICS = [
  "General question",
  "Volunteering (nGreenArmy)",
  "School programme",
  "Host institution",
  "Partnership or CSR",
  "Media",
];

const fieldClass =
  "w-full rounded-lg border border-stroke bg-white px-3 py-2 text-sm text-dark outline-none transition placeholder:text-body-color/60 focus:border-primary focus:ring-2 focus:ring-primary/15";
const labelClass = "mb-1 block text-xs font-semibold text-dark";

/**
 * Simple contact form. Messages go to our own API (not a third-party form service), which checks a hidden honeypot field, how long
 * the form was open, a link limit and rate limits before anything is delivered.
 */
const ContactForm = () => {
  const [openedAt, setOpenedAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => setOpenedAt(Date.now()), []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/gp/public/contact", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, openedAt }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.error || "Something went wrong. Please try again.");
      setSent(true);
      form.reset();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (sent)
    return (
      <div role="status" className="rounded-2xl border border-stroke bg-white p-8 text-center shadow-one motion-safe:animate-gp-rise">
        <SuccessMark />
        <h3 className="text-xl font-semibold text-dark motion-safe:animate-gp-rise" style={rise(0.2)}>
          Message sent
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-body-color motion-safe:animate-gp-rise" style={rise(0.3)}>
          Thank you for writing to us. We read every message and will reply to your email soon.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setOpenedAt(Date.now());
          }}
          className="mt-5 rounded-full border border-stroke px-5 py-2 text-sm font-semibold text-dark transition hover:border-primary hover:text-primary motion-safe:animate-gp-rise"
          style={rise(0.4)}
        >
          Send another message
        </button>
      </div>
    );

  return (
    <form onSubmit={submit} className="rounded-2xl border border-stroke bg-white p-5 shadow-one sm:p-6" noValidate={false}>
      <h3 className="text-lg font-semibold text-dark">Send us a message</h3>
      <p className="mt-1 text-sm text-body-color">A few details and we will get back to you.</p>

      <Honeypot />

      <div className="mt-5 grid gap-x-3 gap-y-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Name
          </label>
          <input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={100} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Email
          </label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={160} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="contact-phone" className={labelClass}>
            Phone <span className="font-normal text-body-color">(optional)</span>
          </label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={20} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="contact-topic" className={labelClass}>
            Topic <span className="font-normal text-body-color">(optional)</span>
          </label>
          <select id="contact-topic" name="topic" defaultValue="" className={fieldClass}>
            <option value="">Choose a topic</option>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className={labelClass}>
            Message
          </label>
          <textarea id="contact-message" name="message" rows={4} required minLength={10} maxLength={2000} className={`${fieldClass} resize-y`} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !openedAt}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
};

export default ContactForm;
