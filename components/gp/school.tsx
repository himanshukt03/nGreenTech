"use client"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, CheckCircle2, Coins, Compass, Lock, Map, Printer, Recycle, Star, Truck } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { can, EWASTE_CATEGORIES } from "@/lib/gp/config"
import { fmtDate, fmtDay, inr, num, patch, post, tripTypeLabel, useApi } from "@/lib/gp/client"
import {
  Badge,
  Btn,
  BtnLink,
  Card,
  Empty,
  ErrorNote,
  Field,
  Gallery,
  Grid,
  KV,
  Loading,
  MapEmbed,
  Modal,
  Muted,
  Notice,
  PageHeader,
  StatCard,
  StatusBadge,
  Stars,
  Table,
  TextArea,
  TextInput,
  TierBadge,
} from "./ui"
import { ListingCard, ListingSections, type ListingSummary } from "./shared"
import { InkStamp } from "./passport"
import { useGpUser } from "./session"

type Summary = {
  balance: number
  reserved: number
  available: number
  lifetime: number
  kg: number
  tier: string
  nextTier: { name: string; at: number } | null
  thresholds: { regular: number; high: number }
  nextPickup: { id: number; scheduledDate: string } | null
  upcoming: Trip[]
  counts: Record<string, number>
  studentsTravelled: number
  recentPickups: { scheduledDate: string; totalKg: number; credits: number }[]
}

type Trip = {
  id: number
  code: string
  status: string
  students: number
  teachers: number
  notes: string
  date: string
  startTime: string
  endTime: string
  attended: number | null
  rating: number | null
  feedback: string | null
  hostNote: string | null
  cancelReason: string | null
  listing: { id: number; title: string; categoryName: string; subcategory: string; area: string; tripType: string; cover: string | null }
  creditsCost: number
  pricePerStudent: number
  amount: number
  paidAt: string | null
  paymentId: string | null
  refundStatus: string | null
  host: { name: string; address: string; lat: number | null; lng: number | null; contactPerson?: string; phone?: string; email?: string } | null
}

const base = "/green-passport/school"

// ---------------------------------------------------------------- overview
export function SchoolOverview() {
  const user = useGpUser()
  const { data, error } = useApi<Summary>("/school/summary")
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />
  const progress = data.nextTier ? Math.min(100, Math.round((data.lifetime / data.nextTier.at) * 100)) : 100
  const maxKg = Math.max(1, ...data.recentPickups.map((p) => Number(p.totalKg)))
  const unlocks = [
    ["Regular hosts", data.thresholds.regular],
    ["High-demand hosts", data.thresholds.high],
  ] as const
  return (
    <div className="space-y-6">
      <PageHeader title="Overview" sub={user.orgName} action={<TierBadge tier={data.tier} />} />

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
        {/* The moment: the school's passport page */}
        <section className="relative overflow-hidden rounded-2xl border border-black/5 p-6 sm:p-7" style={{ background: "#fbf8f1" }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-emerald-800">Green Passport</div>
              <div className="mt-4 text-[13px] text-stone-500">nGreen Credits available</div>
              <div className="mt-1 text-5xl font-semibold tracking-tight tabular-nums text-stone-900">{num(data.available)}</div>
              <div className="mt-2 text-xs text-stone-500 tabular-nums">
                {num(data.balance)} balance{data.reserved ? ` · ${num(data.reserved)} reserved for trip requests` : ""}
              </div>
            </div>
            <InkStamp rim={data.tier} title={`${data.tier} member`} meta={`${num(data.lifetime)} EARNED`} size={112} rotate={-10} className="hidden sm:block flex-shrink-0 w-[104px] h-[104px]" />
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            {unlocks.map(([label, need]) => {
              const open = data.available >= need
              return (
                <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white/60 px-4 py-3">
                  <div>
                    <div className="text-sm font-medium text-stone-900">{label}</div>
                    <div className="text-xs text-stone-500 tabular-nums">{num(need)} credits per trip</div>
                  </div>
                  {open ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} /> Unveiled
                    </span>
                  ) : (
                    <span className="text-xs text-stone-500 tabular-nums">{num(need - data.available)} to go</span>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-6">
            <div className="flex items-baseline justify-between text-xs text-stone-500">
              <span>{num(data.lifetime)} lifetime credits</span>
              <span className="tabular-nums">{data.nextTier ? `${num(data.nextTier.at - data.lifetime)} more to ${data.nextTier.name}` : "Top tier reached"}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-stone-200/80 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-600" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-6">
            <BtnLink href={`${base}/explore`} icon={Compass}>
              Explore trips
            </BtnLink>
          </div>
        </section>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3 sm:gap-4">
          <StatCard label="E-waste collected" value={`${num(data.kg)} kg`} sub="Across all monthly pickups" />
          <StatCard label="Trips completed" value={num(data.counts.completed ?? 0)} sub={`${num(data.studentsTravelled)} students travelled`} />
          <StatCard label="Next pickup" value={<span className="text-xl">{data.nextPickup ? fmtDay(data.nextPickup.scheduledDate) : "Not scheduled"}</span>} sub="nGreenTech schedules one every month" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
        <Card title="Trips in progress" action={<Link href={`${base}/trips`} className="text-sm text-primary font-medium">All trips</Link>} pad={false}>
          <Table
            rows={data.upcoming}
            empty="No trips in progress"
            rowHref={(t) => `${base}/trips/${t.id}`}
            columns={[
              { label: "Trip", render: (t) => <span className="font-medium">{t.host?.name ?? t.listing.title}</span> },
              { label: "Date", render: (t) => <span className="tabular-nums">{fmtDay(t.date)}</span> },
              { label: "Status", render: (t) => <StatusBadge status={t.status} /> },
            ]}
          />
        </Card>
        <Card title="Recent pickups" sub="Kilograms collected per month" action={<Link href={`${base}/pickups`} className="text-sm text-primary font-medium">All pickups</Link>}>
          {data.recentPickups.length ? (
            <div className="flex items-end gap-3 h-44 pt-2">
              {data.recentPickups.map((p, i) => {
                const latest = i === data.recentPickups.length - 1
                return (
                  <div key={p.scheduledDate} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                    <span className={cn("text-xs font-mono tabular-nums", latest ? "text-foreground" : "text-muted-foreground")}>{num(p.totalKg)}</span>
                    <div className={cn("w-full max-w-10 rounded-t-md", latest ? "bg-primary" : "bg-foreground/10")} style={{ height: `${(Number(p.totalKg) / maxKg) * 100}%`, minHeight: 4 }} />
                    <span className="text-[11px] font-mono text-muted-foreground">{new Date(p.scheduledDate + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <Empty icon={Truck} title="No pickups yet">Your first monthly pickup will appear here.</Empty>
          )}
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- explore
type Category = { key: string; name: string; hosts: number; unveiled: number; regular: number; high: number; subs: { name: string; hosts: number; unveiled: number }[] }

export function SchoolExplore() {
  const { data: cats } = useApi<Category[]>("/school/categories")
  const [category, setCategory] = React.useState("")
  const [sub, setSub] = React.useState("")
  const [onlyOpen, setOnlyOpen] = React.useState(false)
  const qs = new URLSearchParams({ ...(category && { category }), ...(sub && { subcategory: sub }), ...(onlyOpen && { unlocked: "1" }) }).toString()
  const { data, error } = useApi<{ available: number; listings: ListingSummary[] }>(`/school/listings?${qs}`)
  const cat = cats?.find((c) => c.key === category)
  const total = cats?.reduce((a, c) => a + c.hosts, 0)
  const live = cats?.filter((c) => c.hosts > 0) ?? []
  const soon = cats?.filter((c) => c.hosts === 0) ?? []
  return (
    <div>
      <PageHeader
        title="Explore trips"
        sub="Browse every category. Hosts your credits cover are unveiled. Names and addresses are shared once a booking is confirmed."
        action={
          data && (
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-sm font-semibold text-primary">
              <Coins className="w-4 h-4" />
              {num(data.available)} credits available
            </div>
          )
        }
      />

      {/* Categories: one tidy row of pills instead of a wall of tiles */}
      <div className="flex flex-wrap gap-2">
        <CategoryPill active={!category} label="All" count={total} onClick={() => { setCategory(""); setSub("") }} />
        {live.map((c) => (
          <CategoryPill key={c.key} active={category === c.key} label={c.name} count={c.hosts} dot={c.unveiled > 0} onClick={() => { setCategory(c.key); setSub("") }} />
        ))}
      </div>
      {soon.length > 0 && (
        <details className="group mt-3 text-sm">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-muted-foreground hover:text-foreground">
            <span className="transition-transform group-open:rotate-90">›</span>
            {soon.length} more categories coming soon
          </summary>
          <div className="mt-2 flex flex-wrap gap-2">
            {soon.map((c) => (
              <span key={c.key} className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted-foreground">{c.name}</span>
            ))}
          </div>
        </details>
      )}

      {cat && cat.subs.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Type</span>
          {[{ name: "", hosts: cat.hosts }, ...cat.subs].map((s) => (
            <button
              key={s.name || "all"}
              onClick={() => setSub(s.name)}
              className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", sub === s.name ? "bg-foreground text-background" : "bg-muted text-foreground hover:bg-muted/70")}
            >
              {s.name || "All"} <span className="opacity-60">{s.hosts}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {data ? <><b className="text-foreground">{data.listings.length}</b> {data.listings.length === 1 ? "trip" : "trips"}{cat ? <> in {cat.name}</> : null}</> : "Loading…"}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={onlyOpen}
          onClick={() => setOnlyOpen((v) => !v)}
          className="inline-flex items-center gap-2.5 text-sm text-foreground"
        >
          <span className={cn("relative h-5 w-9 rounded-full transition-colors", onlyOpen ? "bg-primary" : "bg-border")}>
            <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", onlyOpen ? "left-[18px]" : "left-0.5")} />
          </span>
          Only hosts unveiled for my school
        </button>
      </div>

      <ErrorNote>{error}</ErrorNote>
      {!data ? (
        <Loading />
      ) : data.listings.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {data.listings.map((l) => (
            <ListingCard key={l.id} l={l} showPrice href={`${base}/explore/${l.id}`} />
          ))}
        </div>
      ) : (
        <Card>
          <Empty icon={Compass} title="No hosts here yet">New host institutions join Green Passport every month.</Empty>
        </Card>
      )}
    </div>
  )
}

function CategoryPill({ active, label, count, dot, onClick }: { active: boolean; label: string; count?: number; dot?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border/80 bg-card text-foreground hover:border-primary/50 hover:bg-primary/5",
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-white/20" : "bg-muted text-muted-foreground")}>{count}</span>
      )}
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-white" : "bg-primary")} title="Some hosts unveiled for your school" />}
    </button>
  )
}

// ---------------------------------------------------------------- listing detail + request
type ListingDetail = ListingSummary & {
  overview: string
  whatYouSee?: string[]
  experience?: string[]
  facilities?: string[]
  siteRules?: string[]
  duration?: string
  minGroup?: number
  maxGroup?: number
  photos?: string[]
  slots?: { id: number; date: string; startTime: string; endTime: string }[]
}

export function SchoolListing({ id }: { id: string }) {
  const user = useGpUser()
  const router = useRouter()
  const { data: l, error } = useApi<ListingDetail>(`/school/listings/${id}`)
  const [slot, setSlot] = React.useState<number | null>(null)
  const [f, setF] = React.useState({ students: "", teachers: "", notes: "" })
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!l) return <Loading />
  if (!l.unlocked)
    return (
      <div>
        <PageHeader back={{ href: `${base}/explore`, label: "Explore trips" }} title={l.title} />
        <Notice tone="warn">This host needs {l.creditsNeeded} nGreen Credits. Collect {l.shortfall} more credits to unveil it.</Notice>
      </div>
    )
  const students = Number(f.students) || 0
  const request = async () => {
    setErr("")
    if (!slot) return setErr("Please choose a date.")
    setBusy(true)
    try {
      const r = await post<{ id: number; code: string }>("/school/bookings", { listingId: l.id, slotId: slot, students: f.students, teachers: f.teachers || 0, notes: f.notes })
      toast.success(`Trip ${r.code} requested`)
      router.push(`${base}/trips/${r.id}`)
    } catch (e) {
      setErr((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <div>
      <PageHeader back={{ href: `${base}/explore`, label: "Explore trips" }} title={l.title} sub={`${l.categoryName} · ${l.subcategory} · ${l.area}`} action={<Badge tone={l.tripType === "high" ? "dark" : "green"}>{tripTypeLabel(l.tripType)} host</Badge>} />
      <Gallery photos={l.photos ?? []} title={l.title} />
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8 mt-8 items-start">
        <div>
          <Notice className="mb-6">
            <b>The host&apos;s name and exact address are private.</b> They are shared with your school as soon as your booking is confirmed and paid.
          </Notice>
          <ListingSections l={l} />
        </div>
        <Card className="lg:sticky lg:top-24">
          <div className="text-2xl font-bold text-foreground">
            {inr(l.pricePerStudent)} <span className="text-sm font-normal text-muted-foreground">per student</span>
          </div>
          <Muted className="mt-1 mb-5">
            {l.creditsNeeded} nGreen Credits per trip · {l.minGroup} to {l.maxGroup} students
          </Muted>
          <Field label="Choose a date">
            {l.slots?.length ? (
              <div className="grid gap-2 max-h-64 overflow-y-auto pr-1">
                {l.slots.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlot(s.id)}
                    className={cn("flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm text-left transition-colors", slot === s.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/40")}
                  >
                    <span className="font-semibold">{fmtDay(s.date)}</span>
                    <span className="text-muted-foreground text-xs">
                      {s.startTime} to {s.endTime}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <Notice>No dates are open right now. Please check back soon.</Notice>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <Field label="Students" hint={`Minimum ${l.minGroup}`}>
              <TextInput type="number" min={l.minGroup} max={l.maxGroup} value={f.students} onChange={(e) => setF({ ...f, students: e.target.value })} />
            </Field>
            <Field label="Teachers">
              <TextInput type="number" min={0} value={f.teachers} onChange={(e) => setF({ ...f, teachers: e.target.value })} />
            </Field>
          </div>
          <Field label="Notes for the host" className="mt-4">
            <TextArea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Grades, interests, accessibility needs…" />
          </Field>
          {students > 0 && (
            <Notice tone="ok" className="mt-4">
              Estimated fee <b>{inr((l.pricePerStudent ?? 0) * students)}</b> ({students} × {inr(l.pricePerStudent)}) · {l.creditsNeeded} credits
            </Notice>
          )}
          <div className="mt-4 space-y-3">
            <ErrorNote>{err}</ErrorNote>
            {can(user, "request") ? (
              <Btn className="w-full h-11" loading={busy} onClick={request}>
                Request this trip
              </Btn>
            ) : (
              <Notice>Your role can view trips. Ask your Super Admin or an Admin to request one.</Notice>
            )}
            <Muted>You won&apos;t pay yet. The host confirms the date first; then you pay online to confirm.</Muted>
          </div>
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- trips
export function SchoolTrips() {
  const { data, error } = useApi<Trip[]>("/school/bookings")
  return (
    <div>
      <PageHeader title="My trips" sub="Requests, bookings and past visits." action={<BtnLink href={`${base}/explore`} icon={Compass}>Explore trips</BtnLink>} />
      <ErrorNote>{error}</ErrorNote>
      <Card pad={false}>
        {!data ? (
          <Loading />
        ) : (
          <Table
            rows={data}
            empty="No trips yet."
            rowHref={(t) => `${base}/trips/${t.id}`}
            columns={[
              { label: "Trip", render: (t) => (<><div className="font-semibold">{t.host?.name ?? t.listing.title}</div><Muted>{t.code} · {t.listing.categoryName}</Muted></>) },
              { label: "Date", render: (t) => fmtDay(t.date) },
              { label: "Students", align: "center", render: (t) => t.attended ?? t.students },
              { label: "Amount", align: "right", render: (t) => inr(t.amount) },
              { label: "Status", render: (t) => <StatusBadge status={t.status} /> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: any) => void) => void }
  }
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const s = document.createElement("script")
    s.src = "https://checkout.razorpay.com/v1/checkout.js"
    s.onload = () => resolve()
    s.onerror = () => reject(new Error("Could not load the payment window. Please check your connection."))
    document.body.appendChild(s)
  })
}

const STEPS: [string, string][] = [
  ["requested", "Requested"],
  ["awaiting_payment", "Host accepted"],
  ["confirmed", "Paid and confirmed"],
  ["completed", "Visit completed"],
]

export function SchoolTrip({ id }: { id: string }) {
  const user = useGpUser()
  const { data: t, error, reload } = useApi<Trip>(`/school/bookings/${id}`)
  const [paying, setPaying] = React.useState(false)
  const [demo, setDemo] = React.useState<{ amount: number } | null>(null)
  const [withdraw, setWithdraw] = React.useState(false)
  const [fb, setFb] = React.useState({ rating: 0, feedback: "" })
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!t) return <Loading />
  const stepIndex = STEPS.findIndex(([s]) => s === t.status)

  const pay = async () => {
    setPaying(true)
    try {
      const o = await post<any>(`/school/bookings/${t.id}/pay`)
      if (o.demo) {
        setPaying(false)
        return setDemo({ amount: o.amount })
      }
      await loadRazorpay()
      const rzp = new window.Razorpay!({
        key: o.keyId,
        amount: o.amount * 100,
        currency: "INR",
        order_id: o.orderId,
        name: "nGreenTech · Green Passport",
        description: `Trip ${o.code}`,
        prefill: { name: o.schoolName, email: o.email, contact: o.phone },
        theme: { color: "#059669" },
        handler: async (res: Record<string, string>) => {
          try {
            await post(`/school/bookings/${t.id}/verify`, res)
            toast.success("Payment successful. Your trip is confirmed.")
          } catch (e) {
            toast.error((e as Error).message)
          }
          setPaying(false)
          reload()
        },
        modal: { ondismiss: () => setPaying(false) },
      })
      rzp.on("payment.failed", (r) => toast.error(r?.error?.description || "Payment failed"))
      rzp.open() // stays "paying" until the checkout is dismissed or completed, so it cannot be opened twice
    } catch (e) {
      toast.error((e as Error).message)
      setPaying(false)
    }
  }
  const demoPay = async () => {
    try {
      await post(`/school/bookings/${t.id}/verify`, { demo: true })
      setDemo(null)
      toast.success("Demo payment recorded. Trip confirmed.")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }
  const doWithdraw = async () => {
    try {
      await post(`/school/bookings/${t.id}/cancel`, { reason: "Withdrawn by the school" })
      setWithdraw(false)
      toast.success("Request withdrawn")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }
  const sendFeedback = async () => {
    try {
      await post(`/school/bookings/${t.id}/feedback`, fb)
      toast.success("Thank you for your feedback")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader back={{ href: `${base}/trips`, label: "My trips" }} title={t.host?.name ?? t.listing.title} sub={`${t.code} · ${t.listing.categoryName} · ${t.listing.subcategory}`} action={<StatusBadge status={t.status} />} />
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 items-start">
        <div className="space-y-5">
          {t.status === "awaiting_payment" && (
            <Notice tone="warn">
              <b>The host has accepted your request.</b> Pay {inr(t.amount)} to confirm the trip.
              {t.hostNote && <> Host&apos;s note: “{t.hostNote}”</>}
              <div className="mt-3">
                {can(user, "pay") ? (
                  <Btn loading={paying} onClick={pay}>
                    Pay {inr(t.amount)} online
                  </Btn>
                ) : (
                  <span>Ask your Super Admin or Finance user to complete the payment.</span>
                )}
              </div>
            </Notice>
          )}
          {t.status === "requested" && <Notice>Waiting for the host to confirm this date. You&apos;ll be notified as soon as they respond.</Notice>}
          {t.status === "declined" && <Notice tone="warn">The host could not accept this date.{t.hostNote && <> Note: “{t.hostNote}”.</>} Your credits are free to use for another trip.</Notice>}
          {(t.status === "cancelled" || t.status === "expired") && (
            <Notice tone="warn">
              This trip was {t.status}{t.cancelReason ? `: ${t.cancelReason}` : "."}
              {t.refundStatus && <> Refund status: <StatusBadge status={t.refundStatus} /></>}
            </Notice>
          )}

          {t.host ? (
            <Card title="Your host">
              <KV rows={[["Institution", t.host.name], ["Address", t.host.address], ["Contact", [t.host.contactPerson, t.host.phone, t.host.email].filter(Boolean).join(" · ")]]} />
              <div className="mt-4">
                <MapEmbed lat={t.host.lat} lng={t.host.lng} address={t.host.address} />
              </div>
            </Card>
          ) : (
            <Card>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted text-muted-foreground flex items-center justify-center flex-shrink-0"><Lock className="w-5 h-5" /></div>
                <div>
                  <div className="font-semibold">{t.listing.title}</div>
                  <Muted>{t.listing.area}</Muted>
                  <p className="text-sm text-muted-foreground mt-2">The host&apos;s name, address and map appear here once your booking is confirmed and paid.</p>
                </div>
              </div>
            </Card>
          )}

          {t.status === "completed" && (
            <Card title="Feedback and certificates">
              {t.rating ? (
                <>
                  <Stars value={t.rating} />
                  {t.feedback && <p className="text-sm mt-2">{t.feedback}</p>}
                </>
              ) : (
                <div className="space-y-3">
                  <Field label="How was the visit?"><Stars value={fb.rating} onChange={(r) => setFb({ ...fb, rating: r })} /></Field>
                  <Field label="Comments"><TextArea rows={3} value={fb.feedback} onChange={(e) => setFb({ ...fb, feedback: e.target.value })} /></Field>
                  <Btn disabled={!fb.rating} onClick={sendFeedback} icon={Star}>Send feedback</Btn>
                </div>
              )}
              <div className="mt-5 pt-4 border-t border-border/60">
                <BtnLink variant="outline" icon={Printer} href={`${base}/trips/${t.id}/certificate`}>Participation certificate</BtnLink>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card title="Trip details">
            <KV
              rows={[
                ["Date", fmtDay(t.date)],
                ["Time", `${t.startTime} to ${t.endTime}`],
                ["Students", t.attended ? `${t.students} booked · ${t.attended} attended` : String(t.students)],
                ["Teachers", String(t.teachers)],
                ["Price", `${inr(t.pricePerStudent)} per student`],
                ["Amount", <b key="a">{inr(t.amount)}</b>],
                ["Credits", String(t.creditsCost)],
                ["Paid on", t.paidAt ? fmtDate(t.paidAt) : ""],
              ]}
            />
            {t.paidAt && (
              <div className="mt-4">
                <BtnLink variant="outline" icon={Printer} href={`${base}/trips/${t.id}/receipt`}>Payment receipt</BtnLink>
              </div>
            )}
          </Card>
          <Card title="Progress">
            <ol className="space-y-3">
              {STEPS.map(([s, label], i) => {
                const done = i < stepIndex || t.status === "completed"
                const now = i === stepIndex && t.status !== "completed"
                return (
                  <li key={s} className="flex items-center gap-3 text-sm">
                    <span className={cn("w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0", done ? "bg-primary text-primary-foreground" : now ? "bg-amber-400 text-white" : "bg-muted")}>{done && <CheckCircle2 className="w-3.5 h-3.5" />}</span>
                    <span className={i <= stepIndex ? "font-semibold" : "text-muted-foreground"}>{label}</span>
                  </li>
                )
              })}
            </ol>
            {["requested", "awaiting_payment"].includes(t.status) && can(user, "request") && (
              <Btn variant="outline" size="sm" className="mt-5 text-destructive" onClick={() => setWithdraw(true)}>Withdraw request</Btn>
            )}
          </Card>
        </div>
      </div>

      <Modal open={!!demo} onClose={() => setDemo(null)} title="Demo payment" footer={<><Btn variant="outline" onClick={() => setDemo(null)}>Cancel</Btn><Btn onClick={demoPay}>Simulate successful payment</Btn></>}>
        <Notice tone="warn">Razorpay keys are not configured, so this environment is in demo payment mode. No money will be charged.</Notice>
        <p className="text-sm">Amount: <b>{demo && inr(demo.amount)}</b> for trip {t.code}.</p>
      </Modal>
      <Modal open={withdraw} onClose={() => setWithdraw(false)} title="Withdraw this request?" footer={<><Btn variant="outline" onClick={() => setWithdraw(false)}>Keep it</Btn><Btn variant="destructive" onClick={doWithdraw}>Withdraw</Btn></>}>
        <p className="text-sm text-muted-foreground">Your reserved credits will be released and the date offered to other schools.</p>
      </Modal>
    </div>
  )
}

export function SchoolPrint({ id, kind }: { id: string; kind: "certificate" | "receipt" }) {
  const user = useGpUser()
  const { data: t } = useApi<Trip>(`/school/bookings/${id}`)
  const [name, setName] = React.useState("")
  if (!t) return <Loading />
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6 print:hidden">
        <Link href={`${base}/trips/${t.id}`} className="text-sm text-muted-foreground hover:text-primary">← Back to trip</Link>
        {kind === "certificate" && <TextInput className="max-w-xs" placeholder="Student or class name (optional)" value={name} onChange={(e) => setName(e.target.value)} />}
        <Btn icon={Printer} onClick={() => window.print()}>Print or save as PDF</Btn>
      </div>
      <div className="bg-card max-w-3xl mx-auto p-6 sm:p-10 rounded-2xl border border-border print:border-0 print:p-0">
        {kind === "certificate" ? (
          t.status !== "completed" ? (
            <Notice>The certificate is available after the visit is completed.</Notice>
          ) : (
            <div className="border-[6px] border-double border-primary rounded-xl p-8 sm:p-12 text-center">
              <img src="/images/logo/Ngreen-logo.png" alt="nGreenTech" className="h-10 mx-auto" />
              <div className="text-xs font-semibold text-primary uppercase tracking-[0.2em] mt-6">Green Passport</div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground mt-3">Certificate of Participation</h1>
              <p className="mt-6 text-muted-foreground">This certifies that</p>
              <div className="text-2xl font-bold text-primary mt-2 pb-2 border-b border-border inline-block px-8">{name || `Students of ${user.orgName}`}</div>
              <p className="mt-6 text-foreground leading-relaxed">
                took part in a Green Passport field visit to <b>{t.host?.name ?? t.listing.title}</b> ({t.listing.categoryName}) on <b>{fmtDate(t.date)}</b>,
                <br />
                earned through responsible e-waste collection.
              </p>
              <p className="mt-10 text-xs text-muted-foreground">nGreenTech · {t.code}</p>
            </div>
          )
        ) : !t.paidAt ? (
          <Notice>A receipt is available once the trip is paid.</Notice>
        ) : (
          <div>
            <div className="flex items-start justify-between gap-4">
              <img src="/images/logo/Ngreen-logo.png" alt="nGreenTech" className="h-10" />
              <div className="text-right">
                <h1 className="text-xl font-bold">Payment receipt</h1>
                <Muted>{t.code}</Muted>
              </div>
            </div>
            <p className="mt-8 text-sm"><b>nGreenTech</b><br />info@ngreentech.org</p>
            <p className="mt-4 text-sm"><b>Received from:</b> {user.orgName}</p>
            <table className="w-full text-sm mt-6 border-collapse">
              <thead><tr className="border-b border-border text-left text-xs uppercase text-muted-foreground"><th className="py-2">Description</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Rate</th><th className="py-2 text-right">Amount</th></tr></thead>
              <tbody>
                <tr className="border-b border-border/60"><td className="py-3">Green Passport field trip: {t.host?.name ?? t.listing.title}, {fmtDate(t.date)}</td><td className="py-3 text-right">{t.students}</td><td className="py-3 text-right">{inr(t.pricePerStudent)}</td><td className="py-3 text-right">{inr(t.amount)}</td></tr>
                <tr><td colSpan={3} className="py-3 text-right font-semibold">Total paid</td><td className="py-3 text-right font-bold">{inr(t.amount)}</td></tr>
              </tbody>
            </table>
            <Muted className="mt-6">Paid on {fmtDate(t.paidAt)} · Payment ID {t.paymentId}</Muted>
            <Muted className="mt-1">This is a payment acknowledgement, not a tax invoice.</Muted>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- pickups / credits / profile
type PickupRow = { id: number; scheduledDate: string; status: string; weights: Record<string, number>; totalKg: number | null; credits: number | null }

export function SchoolPickups() {
  const { data } = useApi<PickupRow[]>("/school/pickups")
  const [slip, setSlip] = React.useState<PickupRow | null>(null)
  return (
    <div>
      <PageHeader title="E-waste pickups" sub="nGreenTech collects from your school every month. One nGreen Credit for every kilogram of total weight." />
      <Card pad={false}>
        {!data ? <Loading /> : (
          <Table
            rows={data}
            empty="No pickups yet."
            onRowClick={(p) => p.status === "completed" && setSlip(p)}
            columns={[
              { label: "Date", render: (p) => fmtDay(p.scheduledDate) },
              { label: "Status", render: (p) => <StatusBadge status={p.status} /> },
              { label: "Total weight", align: "right", render: (p) => (p.totalKg != null ? `${num(p.totalKg)} kg` : "—") },
              { label: "Credits earned", align: "right", render: (p) => (p.credits != null ? <b className="text-primary">+{num(p.credits)}</b> : "—") },
              { label: "", align: "right", render: (p) => p.status === "completed" && <span className="text-xs text-primary font-medium">View slip</span> },
            ]}
          />
        )}
      </Card>
      <Modal open={!!slip} onClose={() => setSlip(null)} title={`Weighment slip · ${slip ? fmtDate(slip.scheduledDate) : ""}`}>
        {slip && (
          <>
            <Table
              rows={[...EWASTE_CATEGORIES.map((c) => ({ id: c.key, name: c.name, kg: slip.weights[c.key] ?? 0 }))]}
              columns={[{ label: "Category", render: (r) => r.name }, { label: "Weight (kg)", align: "right", render: (r) => num(r.kg) }]}
            />
            <Notice tone="ok">Total <b>{num(slip.totalKg)} kg</b> · <b>{num(slip.credits)}</b> nGreen Credits earned</Notice>
          </>
        )}
      </Modal>
    </div>
  )
}

const LEDGER: Record<string, string> = { pickup: "E-waste pickup", trip: "Trip booked", refund: "Trip cancelled, credits returned", adjustment: "Adjustment by nGreenTech" }

export function SchoolCredits() {
  const { data: s } = useApi<Summary>("/school/summary")
  const { data } = useApi<{ id: number; delta: number; reason: string; note: string | null; createdAt: string }[]>("/school/ledger")
  return (
    <div>
      <PageHeader title="nGreen Credits" sub="Every credit earned and spent." action={s && <TierBadge tier={s.tier} />} />
      {s && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard emphasis icon={Coins} label="Available" value={num(s.available)} />
          <StatCard icon={CalendarDays} label="Reserved for trip requests" value={num(s.reserved)} />
          <StatCard icon={Star} label="Lifetime credits earned" value={num(s.lifetime)} />
          <StatCard icon={Recycle} label="Total e-waste" value={`${num(s.kg)} kg`} />
        </div>
      )}
      <Card pad={false}>
        {!data ? <Loading /> : (
          <Table
            rows={data}
            empty="No credit activity yet."
            columns={[
              { label: "Date", render: (r) => fmtDate(r.createdAt) },
              { label: "Activity", render: (r) => (<><div className="font-semibold">{LEDGER[r.reason] ?? r.reason}</div><Muted>{r.note}</Muted></>) },
              { label: "Credits", align: "right", render: (r) => <b className={r.delta > 0 ? "text-primary" : "text-destructive"}>{r.delta > 0 ? "+" : ""}{num(r.delta)}</b> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

export function SchoolProfile() {
  const user = useGpUser()
  const { data: p, reload } = useApi<Record<string, string>>("/school/profile")
  const [edit, setEdit] = React.useState<Record<string, string> | null>(null)
  const [err, setErr] = React.useState("")
  if (!p) return <Loading />
  const save = async () => {
    setErr("")
    try {
      await patch("/school/profile", edit)
      toast.success("Profile updated")
      setEdit(null)
      reload()
    } catch (e) {
      setErr((e as Error).message)
    }
  }
  const fld = (k: string, label: string) => (
    <Field label={label}>
      <TextInput value={edit?.[k] ?? ""} onChange={(e) => setEdit({ ...edit!, [k]: e.target.value })} />
    </Field>
  )
  return (
    <div>
      <PageHeader title="School profile" sub={`Member since ${fmtDate(p.createdAt)}`} action={can(user, "profile") && <Btn variant="outline" onClick={() => setEdit({ principalName: p.principalName ?? "", coordinatorName: p.coordinatorName ?? "", coordinatorPhone: p.coordinatorPhone ?? "", coordinatorEmail: p.coordinatorEmail ?? "", students: p.students ?? "", preferredPickupDay: p.preferredPickupDay ?? "", billingName: p.billingName ?? "", gstin: p.gstin ?? "" })}>Edit contacts</Btn>} />
      <Card>
        <KV
          rows={[
            ["School", p.name],
            ["Board", p.board],
            ["Address", [p.address, p.area, p.pincode].filter(Boolean).join(", ")],
            ["Principal", p.principalName],
            ["Coordinator", [p.coordinatorName, p.coordinatorPhone, p.coordinatorEmail].filter(Boolean).join(" · ")],
            ["Students (Grades 4 to 9)", p.students],
            ["Preferred pickup day", p.preferredPickupDay || "Any"],
            ["Billing name", p.billingName || p.name],
            ["GSTIN", p.gstin],
          ]}
        />
        <Muted className="mt-5">To change the school name or address, please write to info@ngreentech.org.</Muted>
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit contacts" footer={<><Btn variant="outline" onClick={() => setEdit(null)}>Cancel</Btn><Btn onClick={save}>Save</Btn></>}>
        {fld("principalName", "Principal")}
        <Grid>{fld("coordinatorName", "Coordinator name")}{fld("coordinatorPhone", "Coordinator phone")}</Grid>
        {fld("coordinatorEmail", "Coordinator email")}
        <Grid>{fld("students", "Students in Grades 4 to 9")}{fld("preferredPickupDay", "Preferred pickup day")}</Grid>
        <Grid>{fld("billingName", "Billing name")}{fld("gstin", "GSTIN")}</Grid>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
    </div>
  )
}

