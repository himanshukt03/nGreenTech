import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check, Compass, MapPin, Package, Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ListingCard, type ListingSummary } from "@/components/gp/shared"
import { RegisterForm } from "@/components/gp/register-form"
import { GpFaq } from "@/components/gp/public-faq"
import { PassportSpread, StampMarker, WeighmentSlip } from "@/components/gp/passport"
import { serverApi } from "@/lib/gp/server-api"
import { EWASTE_CATEGORIES, HOST_CATEGORIES, type Settings, DEFAULT_SETTINGS } from "@/lib/gp/config"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Green Passport | E-waste credits that unlock field trips for schools",
  description:
    "Green Passport is an nGreenTech programme for Bengaluru schools. Students collect e-waste from home, schools earn nGreen Credits for every kilogram, and credits unlock field trips to factories, labs, tech companies and more.",
  alternates: { canonical: "/green-passport" },
  openGraph: {
    title: "Green Passport | nGreenTech",
    description: "Every kilogram of e-waste your school collects earns nGreen Credits that unlock real-world field trips.",
    url: "https://www.ngreentech.org/green-passport",
    type: "website",
  },
}

type Overview = { config: Settings; listings: ListingSummary[]; hostCounts: Record<string, number> }

async function loadData() {
  const o = await serverApi<Overview>("/public/overview", { revalidate: 300 })
  return {
    settings: (o?.config ?? DEFAULT_SETTINGS) as Settings,
    hostCounts: o?.hostCounts ?? {},
    listings: o?.listings ?? [],
  }
}

const fmt = (n: number) => n.toLocaleString("en-IN")


function Eyebrow({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <div className={`flex items-center gap-3 mb-4 ${center ? "justify-center" : ""}`}>
      <span className="w-6 h-px bg-primary" />
      <span className="text-sm font-medium text-primary">{children}</span>
      {center && <span className="w-6 h-px bg-primary" />}
    </div>
  )
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground text-balance">{children}</h2>

const STEPS = [
  ["Collect", "Students bring old phones, cables and gadgets from home. The school sorts them and nGreenTech collects once a month.", Package],
  ["Weigh and earn", "We weigh it at the school. Every kilogram adds one nGreen Credit.", Scale],
  ["Unlock hosts", "Credits unveil host institutions, regular hosts first and then high-demand ones. Browse by category and pick a visit.", Compass],
  ["Book and go", "Request a date, pay online once the host confirms, and the class heads out.", MapPin],
] as const

const SCHOOL_FAQ: [string, string][] = [
  ["Does it cost anything to join?", "No. Joining, the dashboard and monthly e-waste pickups are free. A per-student fee applies only when your school books a field trip."],
  ["How are nGreen Credits calculated?", "One nGreen Credit for every kilogram of e-waste, based on the total weight collected at each monthly pickup. Credits never expire."],
  ["Why sort the e-waste if credits are based on weight?", "Sorting keeps the collection safe and helps send each material to the right downstream partner. Your credits are still based on total weight."],
  ["How many credits does a trip need?", "300 nGreen Credits for a regular host and 500 for a high-demand host. Each trip needs a group of at least 40 students from Grades 4 to 9."],
  ["When do we see the host's name and address?", "As soon as your booking is confirmed and paid. Before that, you see everything about the visit: photos, what students will see and learn, the area and the price per student."],
  ["Who arranges transport and supervision?", "Your school arranges transport and supervises students throughout the visit. The host briefs the group on site safety."],
]

const HOST_FAQ: [string, string][] = [
  ["How often would we host visits?", "You decide. You publish the dates and times that suit you, and schools can only request those."],
  ["How do we get paid?", "nGreenTech pays you your agreed price for every student who attends, after the visit is marked completed in your dashboard."],
  ["Do we deal with payments from schools?", "No. nGreenTech handles bookings and payments with schools."],
  ["Is our name shown publicly?", "No. Your listing shows photos, what students will see and your area. Your name and address are shared only with a school whose booking is confirmed."],
  ["Is there a cost to join?", "No. There is no fee to become a host institution."],
]

export default async function GreenPassportPage() {
  const { settings, hostCounts, listings: featured } = await loadData()
  const t = settings.thresholds
  const tiers = settings.tiers

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative pt-[88px] pb-8 sm:pt-24 sm:pb-10 lg:pt-24 lg:pb-10 lg:min-h-[100svh] lg:flex lg:items-center px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Same background treatment as the home hero: soft gradient, dithered by a faint pattern so it does not band */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" aria-hidden="true" />
        <div
          className="absolute inset-0 opacity-[0.015]"
          aria-hidden="true"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23000000' fillOpacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-10 lg:gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="hidden sm:block">
              <Eyebrow>Green Passport · for Bengaluru schools</Eyebrow>
            </div>
            <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-semibold text-foreground leading-[1.1] tracking-tight text-balance">
              Old gadgets become <span className="text-primary">field trips</span> for students
            </h1>
            <p className="mt-3 sm:mt-5 text-[15px] sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
              Every kilogram of e-waste your students collect earns nGreen Credits, which unlock visits to factories, labs and tech companies.
            </p>
            <div className="mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-row gap-2.5 sm:gap-3">
              <Button size="lg" className="h-10 sm:h-12 rounded-lg sm:rounded-xl px-2 has-[>svg]:px-2 sm:px-6 sm:has-[>svg]:px-6 gap-1.5 sm:gap-2 text-[13px] sm:text-sm font-semibold" asChild>
                <Link href="#register">
                  <span>Register <span className="hidden sm:inline">your </span>school</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-10 sm:h-12 rounded-lg sm:rounded-xl px-2 sm:px-6 text-[13px] sm:text-sm font-medium bg-card hover:bg-primary/5 hover:text-primary hover:border-primary/40 transition-colors" asChild>
                <Link href="#register">
                  <span>Become a host<span className="hidden sm:inline"> institution</span></span>
                </Link>
              </Button>
            </div>
            <p className="mt-3 sm:mt-5 text-sm text-muted-foreground">
              Already enrolled?{" "}
              <Link href="/green-passport/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
          <div className="order-1 lg:order-2">
            <PassportSpread thresholds={t} creditsPerKg={settings.creditsPerKg} tiers={tiers} />
          </div>
        </div>

      </section>

      {/* Why */}
      <section className="py-20 lg:py-24 px-4 border-t border-border/60 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16">
          <div>
            <Eyebrow>Why Green Passport</Eyebrow>
            <H2>E-waste sits in drawers, and most students never see a workplace</H2>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
            <div>
              <h3 className="text-base font-semibold text-foreground">Gadgets stuck at home</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Old phones, cables and chargers sit unused or end up with unsafe informal handlers. Students bring them to school, and nGreenTech coordinates a safe handover to verified downstream partners.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Learning that stays in the classroom</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Few students ever see the inside of a factory, a research lab or a tech company. Green Passport turns their collection effort into visits that show what work really looks like.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#EAF2EC] border-y border-[#D9E7DE]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <Eyebrow>How it works</Eyebrow>
            <H2>Four steps from a drawer at home to a day out</H2>
          </div>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(([title, text, Icon], i) => (
              <li
                key={title}
                className="group relative rounded-2xl border border-[#D2E3D8] bg-white p-6 shadow-[0_1px_2px_rgba(15,61,36,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_-12px_rgba(15,61,36,0.25)]"
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
                  <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                  <span className="absolute right-3 top-1 select-none text-7xl font-bold leading-none text-primary/[0.08]">{i + 1}</span>
                </div>
                <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="relative mt-5 text-xs font-semibold uppercase tracking-wider text-primary">Step {i + 1}</p>
                <h3 className="relative mt-1 text-lg font-semibold text-foreground">{title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                {i < STEPS.length - 1 && (
                  <ArrowRight className="absolute -right-[18px] top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-[#EAF2EC] text-primary lg:block" aria-hidden="true" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Credits */}
      <section id="credits" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <Eyebrow>nGreen Credits</Eyebrow>
            <H2>One kilogram of e‑waste earns one credit</H2>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">
              Credits follow the total weight of each monthly pickup, whatever the mix, and they never expire. Sorting into the seven categories on the slip keeps the collection safe.
            </p>

            <div className="mt-8 rounded-2xl border border-border/80 bg-card divide-y divide-border/70">
              <div className="flex items-baseline justify-between gap-4 px-5 py-4">
                <div>
                  <div className="text-sm font-medium text-foreground">Regular host</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Most hosts, in every category</div>
                </div>
                <div className="text-sm tabular-nums text-foreground">
                  <span className="text-lg font-semibold">{fmt(t.regular)}</span> credits per trip
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-4 px-5 py-4">
                <div>
                  <div className="text-sm font-medium text-foreground">High-demand host</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Especially sought-after visits</div>
                </div>
                <div className="text-sm tabular-nums text-foreground">
                  <span className="text-lg font-semibold">{fmt(t.high)}</span> credits per trip
                </div>
              </div>
              <div className="px-5 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-foreground">Membership tiers</span>
                  <span className="text-xs text-muted-foreground">by lifetime credits earned</span>
                </div>
                <div className="relative mt-4 h-1.5 rounded-full bg-muted">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-primary/70" style={{ width: `${(tiers.silver / tiers.gold) * 100}%` }} />
                </div>
                <div className="relative mt-3 h-10 text-xs">
                  <div className="absolute left-0">
                    <div className="font-medium text-foreground">Bronze</div>
                    <div className="text-muted-foreground tabular-nums">from 0</div>
                  </div>
                  <div className="absolute -translate-x-1/2" style={{ left: `${(tiers.silver / tiers.gold) * 100}%` }}>
                    <div className="font-medium text-foreground">Silver</div>
                    <div className="text-muted-foreground tabular-nums">{fmt(tiers.silver)}</div>
                  </div>
                  <div className="absolute right-0 text-right">
                    <div className="font-medium text-foreground">Gold</div>
                    <div className="text-muted-foreground tabular-nums">{fmt(tiers.gold)}</div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-6 text-sm text-muted-foreground leading-relaxed">
              Not accepted: loose or swollen batteries, CRT TVs and monitors, tube lights or CFLs, broken glass, large appliances and anything leaking.
            </p>
          </div>
          <WeighmentSlip categories={EWASTE_CATEGORIES} creditsPerKg={settings.creditsPerKg} />
        </div>
      </section>

      {/* Destinations */}
      <section id="destinations" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#EAF2EC] border-y border-[#D9E7DE]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8 lg:gap-16 items-end">
            <div>
              <Eyebrow>Destinations</Eyebrow>
              <H2>Twelve kinds of places students can visit</H2>
            </div>
            <p className="text-base text-muted-foreground leading-relaxed">
              Host institutions in and around Bengaluru, from assembly lines to research campuses. Each listing shows what students will see and learn. Host names and addresses stay private until a school&apos;s booking is confirmed.
            </p>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2.5">
            {HOST_CATEGORIES.map((c) => {
              const live = hostCounts[c.key] ?? 0
              return (
                <li
                  key={c.key}
                  title={c.subs.join(", ")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/15 bg-primary/5 text-sm font-medium text-foreground"
                >
                  {c.name}
                  {live > 0 && <span className="text-xs font-semibold text-primary tabular-nums">{live}</span>}
                </li>
              )
            })}
          </ul>

          <div className="mt-14 mb-6 flex items-baseline justify-between gap-4">
            <h3 className="text-xl font-semibold tracking-tight text-foreground">Visits open now</h3>
            {featured.length > 0 && <span className="text-sm text-muted-foreground tabular-nums">{featured.length} {featured.length === 1 ? "host" : "hosts"}</span>}
          </div>
          {featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map((l) => (
                <ListingCard key={l.id} l={l} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
              Host institutions are joining now. Their visits will appear here as soon as they are published.
            </div>
          )}
        </div>
      </section>

      {/* For schools / hosts */}
      <section className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 md:divide-x divide-border/70">
          {(
            [
              ["For schools", "Free to join, with field trips your students earn themselves", ["Free to join, with free monthly pickups", "Field trips for students in Grades 4 to 9", "A dashboard for credits, trips, payments and certificates", "Bronze, Silver and Gold recognition"]],
              ["For host institutions", "A few visits a term, on dates you choose", ["Show curious students what your work involves", "Paid for every student who attends", "You publish your own available dates", "nGreenTech handles schools, bookings and payments"]],
            ] as const
          ).map(([title, sub, items], i) => (
            <div key={title} className={i ? "md:pl-12 pt-10 md:pt-0 mt-10 md:mt-0 border-t md:border-t-0 border-border/70" : "md:pr-12"}>
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
              <ul className="mt-6 space-y-3">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" strokeWidth={2} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#EAF2EC] border-y border-[#D9E7DE]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-16">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <H2>Frequently asked questions</H2>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Something else on your mind? Write to{" "}
              <a href="mailto:info@ngreentech.org" className="text-primary font-medium hover:underline">
                info@ngreentech.org
              </a>
            </p>
          </div>
          <GpFaq schools={SCHOOL_FAQ} hosts={HOST_FAQ} />
        </div>
      </section>

      {/* Register */}
      <section id="register" className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-border/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16">
          <div className="lg:col-span-2">
            <Eyebrow>Join Green Passport</Eyebrow>
            <H2>Register your school or institution</H2>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">Tell us a little about yourselves. Our team reviews every registration and follows up with a detailed form.</p>
            <ol className="mt-8 space-y-5">
              {[
                ["Register here", "A two-minute form with your contact details."],
                ["Complete the detailed form", "We email you a link once we have reviewed your registration."],
                ["Set up your dashboard", "Your Super Admin receives a link to sign in and add colleagues."],
              ].map(([title, text], i) => (
                <li key={title} className="flex items-start gap-4">
                  <StampMarker n={i + 1} className="flex-shrink-0 bg-background" />
                  <div className="pt-1">
                    <div className="text-sm font-semibold text-foreground">{title}</div>
                    <div className="text-sm text-muted-foreground mt-0.5">{text}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-3">
            <RegisterForm />
          </div>
        </div>
      </section>

    </main>
  )
}
