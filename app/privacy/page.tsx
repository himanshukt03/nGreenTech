import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/Common/PageHero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How nGreenTech collects, uses and protects the personal information you share through our website, forms and the Green Passport programme.",
  alternates: { canonical: "/privacy" },
};

const EMAIL = "info@ngreentech.org";
const UPDATED = "7 December 2026";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <p>
        nGreenTech is a youth-led climate action movement, registered as a company under Section 8 of the Companies Act, 2013. This policy
        explains what personal information we collect through this website and the Green Passport programme, why, and what choices you have.
        Questions about it can be sent to{" "}
        <a href={`mailto:${EMAIL}`} className="font-medium text-primary hover:underline">
          {EMAIL}
        </a>
        .
      </p>
    ),
  },
  {
    title: "What we collect",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <b>Green Passport registration.</b> Organisation name, area, contact person, designation, phone, email, website, school size or host
          category, and any note you add. After review we may ask for more detail (for example an address, coordinator, bank details for payouts
          and photographs for a host listing).
        </li>
        <li>
          <b>Green Passport accounts.</b> Name, email, role and password, plus the activity needed to run the
          programme: pickups and weights, credits, trip requests, bookings and payment records.
        </li>
        <li>
          <b>nGreenArmy volunteer registration.</b> Name, age, date of birth, gender, area, school or institution, grade, email, mobile number,
          parent or guardian details and consent, interests, availability and your answers on the form. Volunteers can be under 18, and we ask
          for a parent or guardian&apos;s consent for them.
        </li>
        <li>
          <b>Partner, contact and other forms.</b> The details you type in: names, work or personal email, phone, organisation and your message.
        </li>
        <li>
          <b>Technical information.</b> Basic usage and performance data (pages visited, device and browser type, approximate location from the
          network address) collected by our analytics and hosting providers, and the cookies described below.
        </li>
      </ul>
    ),
  },
  {
    title: "Why we use it",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>To review registrations, set up accounts and run Green Passport: pickups, credits, trip bookings and payments.</li>
        <li>To reply to your messages and to contact you about the programme or activity you signed up for.</li>
        <li>To organise nGreenArmy activities and keep volunteers and their guardians informed.</li>
        <li>To keep the site secure, prevent spam and understand how the site is used so we can improve it.</li>
        <li>To meet legal, accounting and audit obligations.</li>
      </ul>
    ),
  },
  {
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell your personal information. We share it only as needed to run the programme:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <b>Host institutions and schools</b> see the details needed for a trip they are part of, such as the school name, group size, date and
            contact person.
          </li>
          <li>
            <b>Service providers</b> that process data for us: website hosting and analytics (Vercel), form delivery (Web3Forms), and the
            database and email services behind Green Passport. They may process data on servers outside India.
          </li>
          <li>
            <b>Authorities</b>, where the law requires it.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Payments",
    body: (
      <p>
        Payments for Green Passport trips are made by bank transfer outside this website. We do not collect or store card details on the site.
        We keep a record of transfers (amount, date and reference) for accounting.
      </p>
    ),
  },
  {
    title: "Cookies and similar technology",
    body: (
      <p>
        We use a secure sign-in cookie for Green Passport accounts, a small marker cookie that tells the header whether someone may be signed in,
        and short-lived browser storage to avoid repeated checks and duplicate form submissions. Our analytics and performance tools may set their
        own technical identifiers. We do not use advertising cookies.
      </p>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <p>
        We keep personal information for as long as it is needed for the purpose it was collected, and for any period the law requires for
        accounting and audit records. After that we delete or anonymise it. You can ask us to delete your information earlier (see below).
      </p>
    ),
  },
  {
    title: "Children",
    body: (
      <p>
        Young people take part in nGreenArmy and Green Passport activities. We collect a child&apos;s information only with the consent of a parent
        or guardian, or through their school, and we use it only for the activity. A parent or guardian can ask to see, correct or delete a
        child&apos;s information at any time.
      </p>
    ),
  },
  {
    title: "Your choices",
    body: (
      <p>
        You can ask us to show you the information we hold about you, correct it, delete it, or stop contacting you, and you can withdraw consent you
        gave earlier. Email{" "}
        <a href={`mailto:${EMAIL}`} className="font-medium text-primary hover:underline">
          {EMAIL}
        </a>{" "}
        and we will reply. Where it is safe to do so we may need to confirm who you are first.
      </p>
    ),
  },
  {
    title: "Security",
    body: (
      <p>
        We use encrypted connections, restricted access to Green Passport dashboards by role, and standard safeguards on our systems. No online
        service can be perfectly secure, so please use a strong, unique password and keep it private.
      </p>
    ),
  },
  {
    title: "Changes to this policy",
    body: <p>If we change this policy we will update the date below. Significant changes will be announced on this site.</p>,
  },
];

const PrivacyPage = () => (
  <>
    <PageHero
      title="Privacy Policy"
      description="What we collect, why we collect it, who sees it and the choices you have."
      actions={[{ label: "Contact us", href: "/contact" }]}
    />
    <section className="pb-20 pt-12 md:pb-28 md:pt-16">
      <div className="container">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-body-color">Last updated {UPDATED}</p>
          <div className="mt-8 space-y-10">
            {sections.map((s, i) => (
              <section key={s.title}>
                <h2 className="text-xl font-semibold text-dark">
                  {i + 1}. {s.title}
                </h2>
                <div className="mt-3 text-base leading-relaxed text-body-color">{s.body}</div>
              </section>
            ))}
          </div>
          <p className="mt-12 border-t border-stroke pt-6 text-sm text-body-color">
            Back to{" "}
            <Link href="/" className="font-medium text-primary hover:underline">
              the home page
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  </>
);

export default PrivacyPage;
