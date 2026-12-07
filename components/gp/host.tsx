"use client"
import * as React from "react"
import Link from "next/link"
import { CalendarDays, CheckCircle2, IndianRupee, Inbox, Pencil, Plus, Users } from "lucide-react"
import { toast } from "sonner"
import { can } from "@/lib/gp/config"
import { del, fmtDate, fmtDay, inr, num, parseLatLng, patch, post, tripTypeLabel, useApi, useOnce } from "@/lib/gp/client"
import { Badge, Btn, Card, ErrorNote, Field, Gallery, Grid, KV, Loading, MapEmbed, Modal, Muted, Notice, PageHeader, Select, StatCard, StatusBadge, Stars, Table, Tabs, TextArea, TextInput } from "./ui"
import { ListingSections, PhotoUploader, type Photo } from "./shared"
import { useGpUser } from "./session"

type Visit = {
  id: number
  code: string
  status: string
  students: number
  teachers: number
  notes: string
  date: string
  startTime: string
  endTime: string
  listingTitle: string
  school: { name: string; area?: string; board?: string; coordinator?: string; phone?: string; email?: string }
  yourPricePerStudent: number
  payoutAmount: number
  payoutStatus: string
  payoutRef: string | null
  payoutAt: string | null
  attended: number | null
  rating: number | null
  feedback: string | null
  hostNote: string | null
  cancelReason: string | null
  createdAt: string
}

const base = "/green-passport/host"
const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10)

export function HostOverview() {
  const user = useGpUser()
  const { data, error } = useApi<any>("/host/summary")
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />
  return (
    <div className="space-y-6">
      <PageHeader title="Overview" sub={`${user.orgName} · ${data.listing.title}`} action={<StatusBadge status={data.listing.status} />} />
      {data.pendingRequests > 0 && (
        <Notice tone="warn">
          <b>{data.pendingRequests} visit request{data.pendingRequests > 1 ? "s" : ""}</b> waiting for your response. <Link className="font-semibold underline" href={`${base}/requests`}>Review now</Link>
        </Notice>
      )}
      {data.openSlots === 0 && (
        <Notice>
          You have no open dates. <Link className="font-semibold text-primary" href={`${base}/availability`}>Add availability</Link> so schools can request visits.
        </Notice>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard emphasis icon={Inbox} label="Requests to review" value={data.pendingRequests} />
        <StatCard icon={CalendarDays} label="Open dates" value={data.openSlots} />
        <StatCard icon={Users} label="Students hosted" value={num(data.studentsHosted)} sub={`${data.completed} visits completed`} />
        <StatCard icon={IndianRupee} label="Payments due to you" value={inr(data.payoutDue)} sub={`${inr(data.payoutPaid)} received so far`} />
      </div>
      <Card title="Upcoming visits" action={<Link href={`${base}/visits`} className="text-sm text-primary font-medium">All visits</Link>} pad={false}>
        <Table
          rows={data.upcoming as Visit[]}
          empty="No upcoming visits yet."
          columns={[
            { label: "Date", render: (v) => (<><div className="font-semibold">{fmtDay(v.date)}</div><Muted>{v.startTime} to {v.endTime}</Muted></>) },
            { label: "School", render: (v) => (<>{v.school.name}<Muted>{v.school.area}</Muted></>) },
            { label: "Students", align: "center", render: (v) => v.students },
            { label: "Status", render: (v) => <StatusBadge status={v.status} label={v.status === "awaiting_payment" ? "Accepted · awaiting school payment" : undefined} /> },
          ]}
        />
      </Card>
      {data.avgRating && (
        <Card title="School feedback">
          <div className="flex items-center gap-3">
            <Stars value={Math.round(data.avgRating)} />
            <Muted>Average rating {data.avgRating} out of 5</Muted>
          </div>
        </Card>
      )}
    </div>
  )
}

export function HostRequests() {
  const once = useOnce()
  const user = useGpUser()
  const { data, reload, error } = useApi<Visit[]>("/host/bookings")
  const [sel, setSel] = React.useState<Visit | null>(null)
  const [note, setNote] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const rows = (data ?? []).filter((v) => v.status === "requested")
  const respond = once(async (accept: boolean) => {
    setBusy(true)
    try {
      await post(`/host/bookings/${sel!.id}/respond`, { accept, note })
      toast.success(accept ? "Visit accepted" : "Request declined")
      setSel(null)
      setNote("")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  return (
    <div>
      <PageHeader title="Visit requests" sub="Schools request one of your open dates. Accept to confirm the date; the school then completes payment with nGreenTech. Requests expire if they are not answered within a few days." />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={rows}
            empty="No requests waiting."
            columns={[
              { label: "Request", render: (v) => (<><div className="font-semibold">{v.code}</div><Muted>received {fmtDate(v.createdAt)}</Muted></>) },
              { label: "Date", render: (v) => (<><div className="font-semibold">{fmtDay(v.date)}</div><Muted>{v.startTime} to {v.endTime}</Muted></>) },
              { label: "School", render: (v) => (<>{v.school.name}<Muted>{[v.school.area, v.school.board].filter(Boolean).join(" · ")}</Muted></>) },
              { label: "Group", render: (v) => `${v.students} students, ${v.teachers} teachers` },
              { label: "Payment to you", align: "right", render: (v) => inr(v.payoutAmount) },
              { label: "", align: "right", render: (v) => can(user, "visits") && <Btn size="sm" onClick={() => setSel(v)}>Respond</Btn> },
            ]}
          />
        )}
      </Card>
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={`Respond to ${sel?.code}`}
        footer={<><Btn variant="outline" className="text-destructive" loading={busy} onClick={() => respond(false)}>Decline</Btn><Btn loading={busy} onClick={() => respond(true)}>Accept visit</Btn></>}
      >
        {sel && (
          <>
            <KV
              rows={[
                ["Date", `${fmtDay(sel.date)}, ${sel.startTime} to ${sel.endTime}`],
                ["School", `${sel.school.name}, ${sel.school.area ?? ""}`],
                ["Group", `${sel.students} students, ${sel.teachers} teachers`],
                ["School's note", sel.notes || "—"],
                ["Payment to you", `${inr(sel.yourPricePerStudent)} × students who attend (up to ${inr(sel.payoutAmount)})`],
              ]}
            />
            <Field label="Note to the school (optional)">
              <TextArea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: please arrive 15 minutes early at Gate 2." />
            </Field>
            <Muted>If you decline, this date is removed from your open dates.</Muted>
          </>
        )}
      </Modal>
    </div>
  )
}

export function HostVisits() {
  const once = useOnce()
  const user = useGpUser()
  const { data, reload, error } = useApi<Visit[]>("/host/bookings")
  const [tab, setTab] = React.useState<"upcoming" | "completed" | "other">("upcoming")
  const [sel, setSel] = React.useState<Visit | null>(null)
  const [attended, setAttended] = React.useState("")
  const groups = {
    upcoming: (data ?? []).filter((v) => ["confirmed", "awaiting_payment"].includes(v.status)),
    completed: (data ?? []).filter((v) => v.status === "completed"),
    other: (data ?? []).filter((v) => ["declined", "cancelled", "expired"].includes(v.status)),
  }
  const complete = once(async () => {
    try {
      await post(`/host/bookings/${sel!.id}/complete`, { attended })
      toast.success("Visit marked as completed")
      setSel(null)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      <PageHeader title="Visits" sub="Confirmed visits show the school's coordinator. After each visit, mark it completed with the attendance so nGreenTech can pay you." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "upcoming", label: "Upcoming", count: groups.upcoming.length }, { value: "completed", label: "Completed", count: groups.completed.length }, { value: "other", label: "Declined or cancelled" }]} />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={groups[tab]}
            empty="No visits here."
            columns={[
              { label: "Visit", render: (v) => (<><div className="font-semibold">{fmtDay(v.date)}</div><Muted>{v.code} · {v.startTime} to {v.endTime}</Muted></>) },
              { label: "School", render: (v) => (<>{v.school.name}{v.school.coordinator && <Muted>{v.school.coordinator} · {v.school.phone}</Muted>}</>) },
              { label: "Students", align: "center", render: (v) => (v.attended ? `${v.attended} of ${v.students}` : v.students) },
              { label: "Status", render: (v) => <StatusBadge status={v.status} label={v.status === "awaiting_payment" ? "Awaiting school payment" : undefined} /> },
              { label: "Feedback", render: (v) => (v.rating ? <Stars value={v.rating} /> : <Muted>—</Muted>) },
              {
                label: "",
                align: "right",
                render: (v) =>
                  v.status === "confirmed" && can(user, "visits") && (v.date <= today() ? <Btn size="sm" onClick={() => { setSel(v); setAttended(String(v.students)) }}>Mark completed</Btn> : <Muted>After the visit date</Muted>),
              },
            ]}
          />
        )}
      </Card>
      <Modal open={!!sel} onClose={() => setSel(null)} title={`Complete visit ${sel?.code}`} footer={<><Btn variant="outline" onClick={() => setSel(null)}>Cancel</Btn><Btn icon={CheckCircle2} onClick={complete}>Mark completed</Btn></>}>
        {sel && (
          <>
            <Field label="Number of students who attended" hint={`Booked: ${sel.students}`}>
              <TextInput type="number" min={1} max={sel.students} value={attended} onChange={(e) => setAttended(e.target.value)} />
            </Field>
            <Notice tone="ok">Payment to you: {inr(sel.yourPricePerStudent)} × {attended || 0} = <b>{inr(sel.yourPricePerStudent * (Number(attended) || 0))}</b></Notice>
          </>
        )}
      </Modal>
    </div>
  )
}

type SlotRow = { id: number; date: string; startTime: string; endTime: string; status: string; bookingCode: string | null; bookingStatus: string | null }

export function HostAvailability() {
  const once = useOnce()
  const user = useGpUser()
  const { data, reload, error } = useApi<SlotRow[]>("/host/slots")
  const [f, setF] = React.useState({ date: "", startTime: "10:00", endTime: "12:30", repeatWeeks: "1" })
  const [err, setErr] = React.useState("")
  const editable = can(user, "listing")
  const add = once(async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    try {
      const r = await post<{ created: number; skipped: number }>("/host/slots", f)
      toast.success(`${r.created} date${r.created === 1 ? "" : "s"} added${r.skipped ? `, ${r.skipped} already existed` : ""}`)
      reload()
    } catch (e) {
      setErr((e as Error).message)
    }
  })
  const remove = once(async (s: SlotRow) => {
    try {
      await del(`/host/slots/${s.id}`)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div className="space-y-6">
      <PageHeader title="Availability" sub="Add the dates and times you can host a school group. Schools can only request these dates." />
      {editable && (
        <Card title="Add dates">
          <form onSubmit={add} className="grid sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto] gap-4 items-end">
            <Field label="First date"><TextInput type="date" required value={f.date} min={today()} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Start"><TextInput type="time" value={f.startTime} onChange={(e) => setF({ ...f, startTime: e.target.value })} /></Field>
            <Field label="End"><TextInput type="time" value={f.endTime} onChange={(e) => setF({ ...f, endTime: e.target.value })} /></Field>
            <Field label="Repeat weekly for">
              <Select value={f.repeatWeeks} onChange={(e) => setF({ ...f, repeatWeeks: e.target.value })} options={[1, 2, 3, 4, 6, 8, 12].map((n) => ({ value: n, label: n === 1 ? "Just this date" : `${n} weeks` }))} />
            </Field>
            <Btn type="submit" icon={Plus}>Add</Btn>
          </form>
          <div className="mt-3"><ErrorNote>{err}</ErrorNote></div>
          <Muted className="mt-2">Tip: one visit every few weeks works well for most hosts.</Muted>
        </Card>
      )}
      <Card title="Your dates" pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={data}
            empty="No dates added yet."
            columns={[
              { label: "Date", render: (s) => <b>{fmtDay(s.date)}</b> },
              { label: "Time", render: (s) => `${s.startTime} to ${s.endTime}` },
              { label: "Status", render: (s) => <StatusBadge status={s.status} /> },
              { label: "Visit", render: (s) => s.bookingCode ?? <Muted>—</Muted> },
              { label: "", align: "right", render: (s) => editable && ["open", "blocked"].includes(s.status) && s.date >= today() && <Btn size="sm" variant="outline" className="text-destructive" onClick={() => remove(s)}>Remove</Btn> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

type HostListing = {
  id: number
  categoryName: string
  subcategory: string
  tripType: string
  title: string
  area: string
  status: string
  overview: string
  whatYouSee: string
  experience: string
  duration: string
  minGroup: number
  maxGroup: number
  address: string
  lat: number | null
  lng: number | null
  photos: string[]
  photoKeys: string[]
  facilities: string
  siteRules: string
  yourPricePerStudent: number
}

export function ListingEditor({ l, path, onSaved, extra, initialExtra }: { l: HostListing; path: string; onSaved: () => void; extra?: (v: Record<string, any>, set: (k: string, val: any) => void) => React.ReactNode; initialExtra?: Record<string, any> }) {
  const once = useOnce()
  const [open, setOpen] = React.useState(false)
  const [v, setV] = React.useState<Record<string, any>>({})
  const [photos, setPhotos] = React.useState<Photo[]>([])
  const [mapText, setMapText] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const set = (k: string, val: any) => setV((s) => ({ ...s, [k]: val }))
  const t = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value)
  const start = () => {
    setV({ title: l.title, overview: l.overview, whatYouSee: l.whatYouSee, experience: l.experience, duration: l.duration, minGroup: l.minGroup, maxGroup: l.maxGroup, facilities: l.facilities, siteRules: l.siteRules, area: l.area, address: l.address, lat: l.lat, lng: l.lng, ...initialExtra })
    setPhotos(l.photoKeys.map((key, i) => ({ key, url: l.photos[i] })))
    setMapText("")
    setErr("")
    setOpen(true)
  }
  const save = once(async () => {
    setErr("")
    setBusy(true)
    try {
      await patch(path, { ...v, photos: photos.map((p) => p.key) })
      toast.success("Listing saved")
      setOpen(false)
      onSaved()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  return (
    <>
      <Btn icon={Pencil} onClick={start}>Edit listing</Btn>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit listing" wide footer={<><Btn variant="outline" onClick={() => setOpen(false)}>Cancel</Btn><Btn loading={busy} onClick={save}>Save changes</Btn></>}>
        {extra?.(v, set)}
        <Field label="Listing title" hint="Don't include your organisation's name."><TextInput value={v.title ?? ""} onChange={t("title")} maxLength={80} /></Field>
        <Field label="Overview"><TextArea rows={4} value={v.overview ?? ""} onChange={t("overview")} /></Field>
        <Grid>
          <Field label="What students will see" hint="One per line."><TextArea rows={4} value={v.whatYouSee ?? ""} onChange={t("whatYouSee")} /></Field>
          <Field label="What students will experience" hint="One per line."><TextArea rows={4} value={v.experience ?? ""} onChange={t("experience")} /></Field>
          <Field label="Facilities" hint="One per line."><TextArea rows={3} value={v.facilities ?? ""} onChange={t("facilities")} /></Field>
          <Field label="Site rules" hint="One per line."><TextArea rows={3} value={v.siteRules ?? ""} onChange={t("siteRules")} /></Field>
        </Grid>
        <Grid cols={3}>
          <Field label="Duration"><TextInput value={v.duration ?? ""} onChange={t("duration")} /></Field>
          <Field label="Minimum group"><TextInput type="number" min={40} value={v.minGroup ?? ""} onChange={t("minGroup")} /></Field>
          <Field label="Maximum group"><TextInput type="number" min={40} value={v.maxGroup ?? ""} onChange={t("maxGroup")} /></Field>
        </Grid>
        <Field label="Photos"><PhotoUploader photos={photos} onChange={setPhotos} uploadPath={path.includes("/admin/") ? "/admin/photo" : "/host/photo"} /></Field>
        <Grid>
          <Field label="Area (shown publicly)"><TextInput value={v.area ?? ""} onChange={t("area")} /></Field>
          <Field label="Full address (private)"><TextInput value={v.address ?? ""} onChange={t("address")} /></Field>
        </Grid>
        <Field label="Map location" hint="Paste a Google Maps link or latitude, longitude.">
          <TextInput
            value={mapText}
            placeholder={v.lat != null ? `${v.lat}, ${v.lng}` : ""}
            onChange={(e) => {
              setMapText(e.target.value)
              const p = parseLatLng(e.target.value)
              if (p) setV((s) => ({ ...s, ...p }))
            }}
          />
        </Field>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
    </>
  )
}

export function HostListingPage() {
  const user = useGpUser()
  const { data: l, error, reload } = useApi<HostListing>("/host/listing")
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!l) return <Loading />
  return (
    <div>
      <PageHeader title="My listing" sub="This is how your visit appears to schools. Your name and address are shown only to schools with a confirmed booking." action={can(user, "listing") && <ListingEditor l={l} path="/host/listing" onSaved={reload} />} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Category" value={<span className="text-base">{l.categoryName}</span>} sub={l.subcategory} />
        <StatCard label="Listing status" value={<StatusBadge status={l.status} />} sub={`${tripTypeLabel(l.tripType)} host`} />
        <StatCard icon={IndianRupee} label="Your price per student" value={inr(l.yourPricePerStudent)} sub="Paid by nGreenTech per student who attends" />
        <StatCard icon={Users} label="Group size" value={`${l.minGroup} to ${l.maxGroup}`} />
      </div>
      <h2 className="text-xl font-bold text-foreground">{l.title}</h2>
      <Muted className="mb-4 mt-1">{l.area} (shown publicly)</Muted>
      <Gallery photos={l.photos} title={l.title} />
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8 mt-8 items-start">
        <ListingSections l={l} />
        <Card title="Private details" sub="Shared with a school only after its booking is confirmed.">
          <KV rows={[["Name", user.orgName], ["Address", l.address]]} />
          <div className="mt-4"><MapEmbed lat={l.lat} lng={l.lng} address={l.address} height={200} /></div>
          <Muted className="mt-4">To change your category, type or price, please contact nGreenTech.</Muted>
        </Card>
      </div>
    </div>
  )
}

export function HostPayouts() {
  const { data, error } = useApi<Visit[]>("/host/bookings")
  const rows = (data ?? []).filter((v) => ["completed", "confirmed"].includes(v.status))
  const due = rows.filter((v) => v.payoutStatus === "due").reduce((a, v) => a + v.payoutAmount, 0)
  const paid = rows.filter((v) => v.payoutStatus === "paid").reduce((a, v) => a + v.payoutAmount, 0)
  return (
    <div>
      <PageHeader title="Payments" sub="nGreenTech pays your price for every student who attends, after each visit is marked completed." />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <StatCard emphasis icon={IndianRupee} label="Due to you" value={inr(due)} />
        <StatCard icon={CheckCircle2} label="Received" value={inr(paid)} />
        <StatCard icon={Users} label="Students hosted" value={num(rows.filter((v) => v.status === "completed").reduce((a, v) => a + (v.attended ?? 0), 0))} />
      </div>
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={rows}
            empty="No payments yet."
            columns={[
              { label: "Visit", render: (v) => (<><div className="font-semibold">{v.code}</div><Muted>{fmtDay(v.date)} · {v.school.name}</Muted></>) },
              { label: "Students", align: "center", render: (v) => v.attended ?? `${v.students} booked` },
              { label: "Rate", align: "right", render: (v) => inr(v.yourPricePerStudent) },
              { label: "Amount", align: "right", render: (v) => <b>{inr(v.payoutAmount)}</b> },
              { label: "Status", render: (v) => (v.status === "confirmed" ? <Badge>After the visit</Badge> : <StatusBadge status={v.payoutStatus} />) },
              { label: "Reference", render: (v) => (v.payoutRef ? (<>{v.payoutRef}<Muted>{fmtDate(v.payoutAt)}</Muted></>) : "—") },
            ]}
          />
        )}
      </Card>
    </div>
  )
}
