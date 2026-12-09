"use client"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Building2, Coins, Compass, Download, IndianRupee, Map, Plus, Recycle, Send, Truck, Users } from "lucide-react"
import { toast } from "sonner"
import { can, EWASTE_CATEGORIES, HOST_CATEGORIES, type Settings } from "@/lib/gp/config"
import { downloadCsv, fmtDate, fmtDay, inr, num, patch, post, put, tripTypeLabel, useApi, useOnce } from "@/lib/gp/client"
import {
  Badge,
  Btn,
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
  Select,
  StatCard,
  StatusBadge,
  Stars,
  Table,
  Tabs,
  TextArea,
  TextInput,
  TierBadge,
} from "./ui"
import { CredentialsResult, LinkResult, ListingSections, type Credentials } from "./shared"
import { ListingEditor } from "./host"
import { useGpUser } from "./session"
import { AddHost, AddSchool, EditOrg, ManageBooking, NewTrip, OrgUsersManager, SlotsManager } from "./reverta-manage"

const base = "/green-passport/reverta"
const catName = (k?: string) => HOST_CATEGORIES.find((c) => c.key === k)?.name ?? k ?? ""
const todayIst = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10)

type AdminBooking = {
  id: number
  code: string
  status: string
  students: number
  attended: number | null
  date: string
  schoolId: number
  schoolName: string
  hostName: string
  listingTitle: string
  category: string
  creditsCost: number
  listedPrice: number
  hostPrice: number
  amount: number
  paidAmount: number
  hostPayout: number
  revertaShare: number
  paidAt: string | null
  acceptedAt?: string | null
  financeNote?: string
  razorpayPaymentId: string | null
  payoutStatus: string
  payoutRef: string | null
  refundStatus: string | null
  cancelReason: string | null
  rating: number | null
  createdAt: string
}

// ---------------------------------------------------------------- overview
export function RevertaOverview() {
  const user = useGpUser()
  const { data: d, error } = useApi<any>("/admin/overview")
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!d) return <Loading />
  const maxM = Math.max(1, ...d.monthly.map((m: any) => m.kg))
  const maxC = Math.max(1, ...d.categoryKg.map((c: any) => c.kg))
  const bc = d.bookingCounts
  return (
    <div className="space-y-6">
      <PageHeader title="Programme overview" sub="Green Passport at a glance." />
      {d.pendingRegistrations > 0 && can(user, "registrations") && (
        <Notice tone="warn">
          <b>{d.pendingRegistrations} registration{d.pendingRegistrations > 1 ? "s" : ""}</b> {d.pendingRegistrations > 1 ? "need" : "needs"} attention. <Link className="font-semibold underline" href={`${base}/registrations`}>Review</Link>
        </Notice>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard emphasis label="E-waste collected" value={`${num(d.kg)} kg`} sub={`${num(d.creditsIssued)} credits issued`} />
        <StatCard icon={Building2} label="Active schools" value={d.schools} sub={`${d.pickupsScheduled} pickup${d.pickupsScheduled === 1 ? "" : "s"} scheduled`} />
        <StatCard icon={Compass} label="Active hosts" value={d.hosts} sub={`${d.listings} published listing${d.listings === 1 ? "" : "s"}`} />
        <StatCard icon={Users} label="Students travelled" value={num(d.students)} sub={`${bc.completed ?? 0} trip${(bc.completed ?? 0) === 1 ? "" : "s"} completed`} />
      </div>
      {can(user, "finance") && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard icon={IndianRupee} label="Fees collected" value={inr(d.collected)} />
          <StatCard icon={Building2} label="Host cost" value={inr(d.hostCost)} sub={`${inr(d.payoutDue)} payouts due`} />
          <StatCard icon={Coins} label="Net margin (internal)" value={inr(d.revertaShare)} />
          <StatCard icon={Map} label="Trips in progress" value={(bc.requested ?? 0) + (bc.awaiting_payment ?? 0) + (bc.confirmed ?? 0)} sub={`${bc.requested ?? 0} awaiting host · ${bc.awaiting_payment ?? 0} awaiting payment`} />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
        <Card title="E-waste collected" sub="Kilograms per month, last six months">
          {d.monthly.length ? (
            <div className="flex items-end gap-4 h-64 pt-2">
              {d.monthly.map((m: any, i: number) => {
                const latest = i === d.monthly.length - 1
                return (
                  <div key={m.m} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                    <span className={latest ? "text-xs font-mono tabular-nums text-foreground" : "text-xs font-mono tabular-nums text-muted-foreground"}>{num(m.kg)}</span>
                    <div className={latest ? "w-full max-w-14 rounded-t-md bg-primary" : "w-full max-w-14 rounded-t-md bg-foreground/10"} style={{ height: `${(m.kg / maxM) * 100}%`, minHeight: 4 }} />
                    <span className="text-[11px] font-mono text-muted-foreground">{new Date(m.m + "-01T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <Empty icon={Truck} title="No pickups recorded yet" />
          )}
        </Card>
        <Card title="By category" sub="Kilograms, all time">
          <div className="space-y-3.5">
            {d.categoryKg.map((c: any) => (
              <div key={c.key}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate text-muted-foreground">{c.name}</span>
                  <span className="font-mono tabular-nums text-foreground">{num(c.kg)}</span>
                </div>
                <div className="mt-1.5 h-1 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-foreground/25" style={{ width: `${(c.kg / maxC) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- registrations
type Reg = { id: number; type: string; status: string; basic: Record<string, string>; detailed: Record<string, any> | null; notes: string | null; createdAt: string; linkExpiresAt: string | null; photoUrls?: string[] }

export function RevertaRegistrations() {
  const [tab, setTab] = React.useState<"open" | "approved" | "rejected">("open")
  const { data, error } = useApi<Reg[]>("/admin/registrations")
  const groups = {
    open: (data ?? []).filter((r) => ["new", "detailed_sent", "detailed_submitted"].includes(r.status)),
    approved: (data ?? []).filter((r) => r.status === "approved"),
    rejected: (data ?? []).filter((r) => r.status === "rejected"),
  }
  return (
    <div>
      <PageHeader title="Registrations" sub="Basic form → send detailed form → review → approve and email the Super Admin a temporary password." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "open", label: "In progress", count: groups.open.length }, { value: "approved", label: "Approved", count: groups.approved.length }, { value: "rejected", label: "Rejected" }]} />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={groups[tab]}
            empty="No registrations here."
            rowHref={(r) => `${base}/registrations/${r.id}`}
            columns={[
              { label: "Organisation", render: (r) => (<><div className="font-semibold">{r.basic.orgName}</div><Muted>{r.basic.area}</Muted></>) },
              { label: "Type", render: (r) => <Badge tone={r.type === "school" ? "blue" : "green"}>{r.type === "school" ? "School" : "Host"}</Badge> },
              { label: "Contact", render: (r) => (<>{r.basic.contactPerson}<Muted>{r.basic.phone} · {r.basic.email}</Muted></>) },
              { label: "Received", render: (r) => fmtDate(r.createdAt) },
              { label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

export function RevertaRegistration({ id }: { id: string }) {
  const once = useOnce()
  const { data: settings } = useApi<Settings>("/admin/settings")
  const { data: r, reload, error } = useApi<Reg>(`/admin/registrations/${id}`)
  const [link, setLink] = React.useState<{ link?: string | null; emailed?: boolean } | null>(null)
  const [approving, setApproving] = React.useState(false)
  const [approved, setApproved] = React.useState<Credentials | null>(null)
  const [rejecting, setRejecting] = React.useState(false)
  const [opts, setOpts] = React.useState({ hostPrice: "", tripType: "regular" })
  const [notes, setNotes] = React.useState("")
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!r) return <Loading />
  const b = r.basic
  const d = r.detailed
  const mult = settings?.priceMultiplier ?? 2

  const send = once(async () => {
    setBusy(true)
    try {
      setLink(await post(`/admin/registrations/${r.id}/send-detailed`))
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  const approve = once(async () => {
    setErr("")
    setBusy(true)
    try {
      const out = await post(`/admin/registrations/${r.id}/approve`, r.type === "host" ? { hostPrice: Number(opts.hostPrice), tripType: opts.tripType } : {})
      setApproving(false)
      setApproved(out)
      reload()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  const reject = once(async () => {
    try {
      await post(`/admin/registrations/${r.id}/reject`, { notes })
      setRejecting(false)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })

  return (
    <div>
      <PageHeader back={{ href: `${base}/registrations`, label: "Registrations" }} title={b.orgName} sub={`${r.type === "school" ? "School" : "Host institution"} · received ${fmtDate(r.createdAt)}`} action={<StatusBadge status={r.status} />} />
      <div className="flex flex-wrap gap-2 mb-6">
        {["new", "detailed_sent", "detailed_submitted"].includes(r.status) && (
          <Btn icon={Send} loading={busy} variant={r.status === "detailed_submitted" ? "outline" : "default"} onClick={send}>
            {r.status === "new" ? "Send detailed form" : "Send a new form link"}
          </Btn>
        )}
        {r.status === "detailed_submitted" && <Btn onClick={() => { setOpts({ hostPrice: String(d?.expectedPrice ?? ""), tripType: "regular" }); setApproving(true) }}>Approve and create account</Btn>}
        {!["approved", "rejected"].includes(r.status) && <Btn variant="outline" className="text-destructive" onClick={() => setRejecting(true)}>Reject</Btn>}
      </div>
      {r.linkExpiresAt && r.status === "detailed_sent" && <Muted className="mb-4">The current form link expires on {fmtDate(r.linkExpiresAt)}.</Muted>}
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Card title="Basic registration">
          <KV rows={[["Contact person", [b.contactPerson, b.designation].filter(Boolean).join(", ")], ["Phone", b.phone], ["Email", b.email], ["Area", b.area], ["Category", catName(b.category)], ["Students (Grades 4 to 9)", b.students], ["Website", b.website], ["Note", b.note]]} />
        </Card>
        <Card title="Detailed form">
          {!d ? (
            <Empty title="Not submitted yet">{r.status === "new" ? "Send the detailed form link to continue." : "Waiting for the organisation to complete the form."}</Empty>
          ) : r.type === "school" ? (
            <KV rows={[["School", d.schoolName], ["Board", d.board], ["Address", [d.address, d.area, d.pincode].filter(Boolean).join(", ")], ["Principal", d.principalName], ["Coordinator", [d.coordinatorName, d.coordinatorPhone, d.coordinatorEmail].filter(Boolean).join(" · ")], ["Students", d.students], ["Sections", d.sections], ["Storage", d.storage], ["Pickup day", d.preferredPickupDay], ["Drive frequency", d.driveFrequency], ["First drive", d.firstDriveDate], ["Billing", d.billingName], ["GSTIN", d.gstin], ["Super Admin", `${d.superAdminName} · ${d.superAdminEmail}`]]} />
          ) : (
            <KV rows={[["Organisation", d.orgName], ["Contact", [d.contactPerson, d.phone, d.email].filter(Boolean).join(" · ")], ["Category", `${catName(d.category)} › ${d.subcategory}`], ["Listing title", d.publicTitle], ["Address", [d.address, d.area, d.city, d.pincode].filter(Boolean).join(", ")], ["Group size", `${d.minGroup} to ${d.maxGroup}`], ["Preferred days", d.availableDays], ["Host price per student", d.expectedPrice && inr(d.expectedPrice)], ["Bank", d.bankAccountName && `${d.bankAccountName} · ${d.bankAccountNumber} · ${d.bankIfsc}`], ["GSTIN / PAN", [d.gstin, d.pan].filter(Boolean).join(" / ")], ["Super Admin", `${d.superAdminName} · ${d.superAdminEmail}`]]} />
          )}
        </Card>
      </div>
      {d && r.type === "host" && (
        <Card title="Listing preview (as schools will see it)" className="mt-6">
          <RegPhotos urls={r.photoUrls ?? []} title={d.publicTitle} />
          <div className="mt-6"><ListingSections l={{ ...d, overview: d.overview, area: d.area }} /></div>
          <MapEmbed lat={d.lat === "" ? null : d.lat} lng={d.lng === "" ? null : d.lng} address={`${d.address} ${d.city ?? ""}`} />
        </Card>
      )}

      <LinkResult result={link} onClose={() => setLink(null)} title="Detailed form link" intro="The organisation can now complete the detailed form." />
      <CredentialsResult result={approved} onClose={() => setApproved(null)} title="Account created" />
      <Modal open={approving} onClose={() => setApproving(false)} title={`Approve ${b.orgName}`} footer={<><Btn variant="outline" onClick={() => setApproving(false)}>Cancel</Btn><Btn loading={busy} onClick={approve}>Approve</Btn></>}>
        <p className="text-sm">This creates the {r.type === "host" ? "host account and publishes the listing" : "school account"}, and emails a temporary password to <b>{d?.superAdminEmail}</b>. They must choose their own password at first sign-in.</p>
        {r.type === "host" && (
          <>
            <Field label="Host type" hint={`Regular hosts need ${settings?.thresholds.regular ?? 100} credits per trip; high-demand hosts need ${settings?.thresholds.high ?? 200}. Any category can be either.`}>
              <Select value={opts.tripType} onChange={(e) => setOpts({ ...opts, tripType: e.target.value })} options={[{ value: "regular", label: "Regular" }, { value: "high", label: "High-demand" }]} />
            </Field>
            <Field label="Host price per student (₹)" hint="What nGreenTech pays the host per student.">
              <TextInput type="number" value={opts.hostPrice} onChange={(e) => setOpts({ ...opts, hostPrice: e.target.value })} />
            </Field>
            <Notice>Internal: schools will see <b>{inr(Number(opts.hostPrice || 0) * mult)}</b> per student (host price × {mult}).</Notice>
          </>
        )}
        <ErrorNote>{err}</ErrorNote>
      </Modal>
      <Modal open={rejecting} onClose={() => setRejecting(false)} title="Reject registration" footer={<><Btn variant="outline" onClick={() => setRejecting(false)}>Cancel</Btn><Btn variant="destructive" onClick={reject}>Reject</Btn></>}>
        <Field label="Internal note"><TextArea value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      </Modal>
    </div>
  )
}

function RegPhotos({ urls, title }: { urls: string[]; title: string }) {
  return <Gallery photos={urls} title={title} />
}

// ---------------------------------------------------------------- schools
export function RevertaSchools() {
  const user = useGpUser()
  const { data, error } = useApi<any[]>("/admin/schools")
  const [q, setQ] = React.useState("")
  const rows = (data ?? []).filter((s) => !q || `${s.name} ${s.area}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title="Schools" sub={`${data?.length ?? "…"} enrolled schools`} action={<><TextInput className="w-60" placeholder="Search schools" value={q} onChange={(e) => setQ(e.target.value)} />{can(user, "orgs") && <AddSchool />}</>} />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={rows}
            empty="No schools yet."
            rowHref={(s) => `${base}/schools/${s.id}`}
            columns={[
              { label: "School", render: (s) => (<><div className="font-semibold">{s.name}</div><Muted>{s.area} · {s.coordinator}</Muted></>) },
              { label: "Tier", render: (s) => <TierBadge tier={s.tier} /> },
              { label: "E-waste", align: "right", render: (s) => `${num(s.kg)} kg` },
              { label: "Available credits", align: "right", render: (s) => <b>{num(s.available)}</b> },
              { label: "Trips", align: "center", render: (s) => s.trips },
              { label: "Status", render: (s) => <StatusBadge status={s.status} /> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

export function RevertaSchool({ id }: { id: string }) {
  const once = useOnce()
  const user = useGpUser()
  const { data: s, reload, error } = useApi<any>(`/admin/schools/${id}`)
  const [tab, setTab] = React.useState<"trips" | "pickups" | "ledger" | "users">("trips")
  const [adj, setAdj] = React.useState<{ delta: string; note: string } | null>(null)
  const [link, setLink] = React.useState<{ link?: string | null; emailed?: boolean } | null>(null)
  const [adjBusy, setAdjBusy] = React.useState(false)
  if (!s) return <Loading error={error} />
  const p = s.profile
  const adjust = async () => {
    if (adjBusy) return // a double click must not apply the credit change twice
    setAdjBusy(true)
    try {
      await post(`/admin/schools/${s.id}/adjust`, adj)
      toast.success("Credits adjusted")
      setAdj(null)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setAdjBusy(false)
    }
  }
  const setStatus = once(async (status: string) => {
    try {
      await post(`/admin/orgs/${s.id}/status`, { status })
      toast.success(status === "active" ? "School reactivated" : "School suspended")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      <PageHeader
        back={{ href: `${base}/schools`, label: "Schools" }}
        title={s.name}
        sub={`${p.area ?? ""} · joined ${fmtDate(s.createdAt)}`}
        action={
          <>
            <TierBadge tier={s.summary.tier} />
            <StatusBadge status={s.status} />
            {can(user, "credits") && <Btn size="sm" variant="outline" onClick={() => setAdj({ delta: "", note: "" })}>Adjust credits</Btn>}
            {can(user, "orgs") && <EditOrg orgId={s.id} type="school" name={s.name} profile={s.profile} onSaved={reload} />}
            {can(user, "bookings") && s.status === "active" && <NewTrip schoolId={s.id} schoolName={s.name} available={s.summary.available} onDone={reload} />}
            {can(user, "orgs") && <Btn size="sm" variant="outline" className={s.status === "active" ? "text-destructive" : ""} onClick={() => setStatus(s.status === "active" ? "suspended" : "active")}>{s.status === "active" ? "Suspend" : "Reactivate"}</Btn>}
          </>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard emphasis icon={Coins} label="Available credits" value={num(s.summary.available)} sub={s.summary.reserved ? `${s.summary.reserved} reserved` : undefined} />
        <StatCard icon={Coins} label="Lifetime credits" value={num(s.summary.lifetime)} />
        <StatCard icon={Recycle} label="E-waste" value={`${num(s.summary.kg)} kg`} />
        <StatCard icon={Map} label="Trips" value={s.bookings.filter((b: any) => ["confirmed", "completed"].includes(b.status)).length} />
      </div>
      <Card title="Profile" className="mb-6">
        <KV rows={[["Board", p.board], ["Address", [p.address, p.area, p.pincode].filter(Boolean).join(", ")], ["Principal", p.principalName], ["Coordinator", [p.coordinatorName, p.coordinatorPhone, p.coordinatorEmail].filter(Boolean).join(" · ")], ["Students", p.students], ["Pickup day", p.preferredPickupDay], ["Drive frequency", p.driveFrequency], ["First drive", p.firstDriveDate], ["Billing", p.billingName], ["GSTIN", p.gstin]]} />
      </Card>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "trips", label: "Trips", count: s.bookings.length }, { value: "pickups", label: "Pickups", count: s.pickups.length }, { value: "ledger", label: "Credit ledger" }, { value: "users", label: "Users" }]} />
      <Card pad={false}>
        {tab === "trips" && <Table rows={s.bookings} empty="No trips." columns={[{ label: "Trip", render: (b: any) => (<><div className="font-semibold">{b.code}</div><Muted>{b.hostName}</Muted></>) }, { label: "Date", render: (b: any) => fmtDay(b.date) }, { label: "Students", render: (b: any) => b.students }, { label: "Amount", render: (b: any) => inr(b.amount) }, { label: "Status", render: (b: any) => <StatusBadge status={b.status} /> }]} />}
        {tab === "pickups" && <Table rows={s.pickups} empty="No pickups." columns={[{ label: "Date", render: (x: any) => fmtDay(x.scheduledDate) }, { label: "Status", render: (x: any) => <StatusBadge status={x.status} /> }, ...EWASTE_CATEGORIES.map((c) => ({ label: c.name.split(" ")[0], align: "right" as const, render: (x: any) => x.weights?.[c.key] ?? "—" })), { label: "Total kg", align: "right", render: (x: any) => <b>{x.totalKg ?? "—"}</b> }, { label: "Credits", align: "right", render: (x: any) => x.credits ?? "—" }]} />}
        {tab === "ledger" && <Table rows={s.ledger} columns={[{ label: "Date", render: (x: any) => fmtDate(x.createdAt) }, { label: "Reason", render: (x: any) => x.reason }, { label: "Note", render: (x: any) => x.note }, { label: "Credits", align: "right", render: (x: any) => <b className={x.delta > 0 ? "text-primary" : "text-destructive"}>{x.delta > 0 ? "+" : ""}{x.delta}</b> }]} />}
        {tab === "users" && <OrgUsersManager orgId={s.id} orgType="school" users={s.users} onChanged={reload} />}
      </Card>
      <Modal open={!!adj} onClose={() => setAdj(null)} title="Adjust nGreen Credits" footer={<><Btn variant="outline" onClick={() => setAdj(null)}>Cancel</Btn><Btn loading={adjBusy} onClick={adjust}>Save adjustment</Btn></>}>
        {adj && (
          <>
            <Field label="Change" hint="Use a minus sign to deduct."><TextInput type="number" value={adj.delta} onChange={(e) => setAdj({ ...adj, delta: e.target.value })} /></Field>
            <Field label="Reason (visible to the school)" required><TextInput value={adj.note} onChange={(e) => setAdj({ ...adj, note: e.target.value })} /></Field>
          </>
        )}
      </Modal>
      <LinkResult result={link} onClose={() => setLink(null)} title="Sign-in link" intro="The user can now set a password." />
    </div>
  )
}

// ---------------------------------------------------------------- hosts & listings
export function RevertaHosts() {
  const user = useGpUser()
  const { data, error } = useApi<any[]>("/admin/hosts")
  return (
    <div>
      <PageHeader title="Hosts and listings" sub={`${data?.length ?? "…"} host listings`} action={can(user, "orgs") && <AddHost />} />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={data}
            empty="No hosts yet."
            rowHref={(l) => `${base}/hosts/${l.id}`}
            columns={[
              { label: "Host", render: (l) => (<><div className="font-semibold">{l.orgName}</div><Muted>{l.title}</Muted></>) },
              { label: "Category", render: (l) => (<>{l.categoryName}<Muted>{l.subcategory}</Muted></>) },
              { label: "Type", render: (l) => <Badge tone={l.tripType === "high" ? "dark" : "green"}>{tripTypeLabel(l.tripType)}</Badge> },
              { label: "Host / listed price", align: "right", render: (l) => (<>{inr(l.hostPrice)} / <b>{inr(l.listedPrice)}</b></>) },
              { label: "Open dates", align: "center", render: (l) => l.openSlots },
              { label: "Visits", align: "center", render: (l) => `${l.completed} / ${l.bookings}` },
              { label: "Status", render: (l) => <StatusBadge status={l.status} /> },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

export function RevertaListing({ id }: { id: string }) {
  const once = useOnce()
  const user = useGpUser()
  const { data: settings } = useApi<Settings>("/admin/settings")
  const { data: l, reload, error } = useApi<any>(`/admin/listings/${id}`)
  const [tab, setTab] = React.useState<"bookings" | "slots" | "users">("bookings")
  const [link, setLink] = React.useState<{ link?: string | null; emailed?: boolean } | null>(null)
  if (!l) return <Loading error={error} />
  const p = l.orgProfile
  const mult = settings?.priceMultiplier ?? 2
  const setStatus = once(async (status: string) => {
    try {
      await patch(`/admin/listings/${l.id}`, { status })
      toast.success("Listing updated")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const editable = can(user, "listings")
  return (
    <div>
      <PageHeader
        back={{ href: `${base}/hosts`, label: "Hosts and listings" }}
        title={l.orgName}
        sub={`${l.title} · ${l.categoryName} › ${l.subcategory}`}
        action={
          <>
            <StatusBadge status={l.status} />
            {editable && (l.status !== "published" ? <Btn size="sm" onClick={() => setStatus("published")}>Publish</Btn> : <Btn size="sm" variant="outline" onClick={() => setStatus("paused")}>Pause listing</Btn>)}
            {editable && (
              <ListingEditor
                l={l}
                path={`/admin/listings/${l.id}`}
                onSaved={reload}
                initialExtra={{ tripType: l.tripType, category: l.category, subcategory: l.subcategory, hostPrice: l.hostPrice }}
                extra={(v, set) => {
                  const cat = HOST_CATEGORIES.find((c) => c.key === (v.category ?? l.category))
                  return (
                    <div className="p-4 rounded-xl bg-muted/40 border border-border/70 space-y-4">
                      <div className="text-xs font-semibold text-primary uppercase tracking-wider">Managed by nGreenTech</div>
                      <Grid>
                        <Field label="Host type" hint="High-demand hosts need more credits per trip."><Select value={v.tripType ?? l.tripType} onChange={(e) => set("tripType", e.target.value)} options={[{ value: "regular", label: "Regular" }, { value: "high", label: "High-demand" }]} /></Field>
                        <Field label="Host price per student (₹)" hint={`Schools see ${inr(Number(v.hostPrice ?? l.hostPrice) * mult)}`}><TextInput type="number" value={v.hostPrice ?? ""} onChange={(e) => set("hostPrice", e.target.value)} /></Field>
                        <Field label="Category"><Select value={v.category ?? l.category} onChange={(e) => { set("category", e.target.value); set("subcategory", "") }} options={HOST_CATEGORIES.map((c) => ({ value: c.key, label: c.name }))} /></Field>
                        <Field label="Subcategory"><Select value={v.subcategory ?? l.subcategory} onChange={(e) => set("subcategory", e.target.value)} placeholder="Choose" options={[...(cat?.subs ?? [])]} /></Field>
                      </Grid>
                    </div>
                  )
                }}
              />
            )}
          </>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard icon={IndianRupee} label="Host price per student" value={inr(l.hostPrice)} sub="Paid to the host" />
        <StatCard emphasis icon={IndianRupee} label="Listed price per student" value={inr(l.listedPrice)} sub="Shown to schools" />
        <StatCard icon={Compass} label="Host type" value={<span className="text-lg">{tripTypeLabel(l.tripType)}</span>} sub={`${l.tripType === "high" ? settings?.thresholds.high ?? 200 : settings?.thresholds.regular ?? 100} credits per trip`} />
        <StatCard icon={Map} label="Open dates · visits completed" value={`${l.slots.filter((s: any) => s.status === "open").length} · ${l.bookings.filter((b: any) => b.status === "completed").length}`} />
      </div>
      <Gallery photos={l.photos} title={l.title} />
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8 mt-8 items-start">
        <ListingSections l={l} />
        <Card title="Host contact (private)" action={can(user, "orgs") ? <EditOrg orgId={l.orgId} type="host" name={l.orgName} profile={l.orgProfile} onSaved={reload} /> : undefined}>
          <KV rows={[["Contact", [p.contactPerson, p.designation].filter(Boolean).join(", ")], ["Phone", p.phone], ["Email", p.email], ["Website", p.website], ["Address", l.address], ["Bank", p.bankAccountName && `${p.bankAccountName}\n${p.bankAccountNumber} · ${p.bankIfsc}`], ["GSTIN / PAN", [p.gstin, p.pan].filter(Boolean).join(" / ")]]} />
          <div className="mt-4"><MapEmbed lat={l.lat} lng={l.lng} address={l.address} height={180} /></div>
        </Card>
      </div>
      <div className="mt-8">
        <Tabs value={tab} onChange={setTab} tabs={[{ value: "bookings", label: "Visits", count: l.bookings.length }, { value: "slots", label: "Availability", count: l.slots.length }, { value: "users", label: "Users" }]} />
        <Card pad={false}>
          {tab === "bookings" && <Table rows={l.bookings} empty="No visits yet." columns={[{ label: "Trip", render: (b: any) => (<><div className="font-semibold">{b.code}</div><Muted>{b.schoolName}</Muted></>) }, { label: "Date", render: (b: any) => fmtDay(b.date) }, { label: "Students", render: (b: any) => b.attended ?? b.students }, { label: "Paid by school", render: (b: any) => inr(b.paidAmount) }, { label: "Host payout", render: (b: any) => inr(b.hostPayout) }, { label: "Status", render: (b: any) => <StatusBadge status={b.status} /> }, { label: "Rating", render: (b: any) => (b.rating ? <Stars value={b.rating} /> : "—") }]} />}
          {tab === "slots" && <SlotsManager listingId={l.id} slots={l.slots} onChanged={reload} />}
          {tab === "users" && <OrgUsersManager orgId={l.orgId} orgType="host" users={l.users} onChanged={reload} />}
        </Card>
      </div>
      <LinkResult result={link} onClose={() => setLink(null)} title="Sign-in link" intro="The user can now set a password." />
    </div>
  )
}

// ---------------------------------------------------------------- pickups & weighment
export function RevertaPickups() {
  const once = useOnce()
  const user = useGpUser()
  const [month, setMonth] = React.useState(todayIst().slice(0, 7))
  const { data, reload, error } = useApi<any[]>(`/admin/pickups?month=${month}`)
  const { data: schools } = useApi<any[]>("/admin/schools")
  const [sched, setSched] = React.useState<{ date: string; all: boolean; schoolIds: number[] } | null>(null)
  const [rec, setRec] = React.useState<any | null>(null)
  const [weights, setWeights] = React.useState<Record<string, string>>({})
  const [note, setNote] = React.useState("")
  const total = Math.round(Object.values(weights).reduce((a, v) => a + (Number(v) || 0), 0) * 10) / 10
  const editable = can(user, "pickups")
  const schedule = once(async () => {
    try {
      const r = await post<{ created: number; skipped: number }>("/admin/pickups/schedule", sched)
      toast.success(`${r.created} pickup${r.created === 1 ? "" : "s"} scheduled${r.skipped ? `, ${r.skipped} already had one this month` : ""}`)
      setSched(null)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const record = once(async () => {
    try {
      const r = await post<{ total: number; credits: number }>(`/admin/pickups/${rec.id}/record`, { weights, notes: note })
      toast.success(`${r.total} kg recorded. ${r.credits} credits added.`)
      setRec(null)
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const cancel = once(async (p: any) => {
    try {
      await patch(`/admin/pickups/${p.id}`, { cancel: true })
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      <PageHeader
        title="Pickups and weighment"
        sub="Every school is collected once a month. Credits = total kg × credits per kg."
        action={
          <>
            <TextInput type="month" className="w-44" value={month} onChange={(e) => setMonth(e.target.value)} />
            {editable && <Btn icon={Plus} onClick={() => setSched({ date: todayIst(), all: true, schoolIds: [] })}>Schedule pickups</Btn>}
          </>
        }
      />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={data}
            empty="No pickups this month."
            columns={[
              { label: "Date", render: (p) => <b>{fmtDay(p.scheduledDate)}</b> },
              { label: "School", render: (p) => (<>{p.schoolName}<Muted>{p.area}</Muted></>) },
              { label: "Status", render: (p) => <StatusBadge status={p.status} /> },
              { label: "Total kg", align: "right", render: (p) => (p.totalKg != null ? num(p.totalKg) : "—") },
              { label: "Credits", align: "right", render: (p) => (p.credits != null ? <b className="text-primary">+{p.credits}</b> : "—") },
              {
                label: "",
                align: "right",
                render: (p) =>
                  p.status === "scheduled" && editable && (
                    <div className="flex justify-end gap-2">
                      <Btn size="sm" onClick={() => { setRec(p); setWeights({}); setNote("") }}>Record weighment</Btn>
                      <Btn size="sm" variant="outline" onClick={() => cancel(p)}>Cancel</Btn>
                    </div>
                  ),
              },
            ]}
          />
        )}
      </Card>
      <Modal open={!!sched} onClose={() => setSched(null)} title="Schedule monthly pickups" footer={<><Btn variant="outline" onClick={() => setSched(null)}>Cancel</Btn><Btn onClick={schedule}>Schedule</Btn></>}>
        {sched && (
          <>
            <Field label="Pickup date" hint="Past dates are allowed, to enter historical pickups. Weigh them in afterwards to issue credits."><TextInput type="date" min="2020-01-01" value={sched.date} onChange={(e) => setSched({ ...sched, date: e.target.value })} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[var(--primary)]" checked={sched.all} onChange={(e) => setSched({ ...sched, all: e.target.checked })} /> All active schools without a pickup this month</label>
            {!sched.all && (
              <div className="max-h-64 overflow-y-auto rounded-xl border border-border p-3 space-y-1.5">
                {(schools ?? []).filter((s) => s.status === "active").map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="accent-[var(--primary)]" checked={sched.schoolIds.includes(s.id)} onChange={(e) => setSched({ ...sched, schoolIds: e.target.checked ? [...sched.schoolIds, s.id] : sched.schoolIds.filter((x) => x !== s.id) })} />
                    {s.name} <Muted>{s.area}</Muted>
                  </label>
                ))}
              </div>
            )}
            <Muted>Tip: schedule schools in the same area on the same date so one vehicle can cover them. Schools are only notified about future pickups.</Muted>
          </>
        )}
      </Modal>
      <Modal open={!!rec} onClose={() => setRec(null)} title={`Weighment · ${rec?.schoolName ?? ""}`} footer={<><Btn variant="outline" onClick={() => setRec(null)}>Cancel</Btn><Btn disabled={!total} onClick={record}>Save and issue credits</Btn></>}>
        <div className="space-y-2.5">
          {EWASTE_CATEGORIES.map((c) => (
            <div key={c.key} className="grid grid-cols-[1fr_120px] items-center gap-3">
              <span className="text-sm">{c.name}</span>
              <TextInput type="number" min={0} step={0.1} placeholder="kg" value={weights[c.key] ?? ""} onChange={(e) => setWeights({ ...weights, [c.key]: e.target.value })} />
            </div>
          ))}
        </div>
        <Notice tone="ok">Total <b>{total} kg</b> → <b>{Math.floor(total)}</b> nGreen Credits (at 1 credit per kg)</Notice>
        <Field label="Notes"><TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: 2 swollen batteries refused" /></Field>
      </Modal>
    </div>
  )
}

// ---------------------------------------------------------------- bookings
export function RevertaBookings() {
  const user = useGpUser()
  const { data, reload, error } = useApi<AdminBooking[]>("/admin/bookings")
  const [tab, setTab] = React.useState<"active" | "completed" | "closed">("active")
  const [sel, setSel] = React.useState<AdminBooking | null>(null)
  const groups = {
    active: (data ?? []).filter((b) => ["requested", "awaiting_payment", "confirmed"].includes(b.status)),
    completed: (data ?? []).filter((b) => b.status === "completed"),
    closed: (data ?? []).filter((b) => ["cancelled", "declined", "expired"].includes(b.status)),
  }
  return (
    <div>
      <PageHeader title="Trips and bookings" sub="Every trip request across all schools and hosts." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "active", label: "Active", count: groups.active.length }, { value: "completed", label: "Completed", count: groups.completed.length }, { value: "closed", label: "Cancelled, declined or expired" }]} />
      <Card pad={false}>
        {!data ? <Loading error={error} /> : (
          <Table
            rows={groups[tab]}
            empty="No trips here."
            columns={[
              { label: "Trip", render: (b) => (<><div className="font-semibold">{b.code}</div><Muted>{fmtDate(b.createdAt)}</Muted></>) },
              { label: "School → Host", render: (b) => (<><div className="font-semibold">{b.schoolName}</div><Muted>→ {b.hostName} ({b.category})</Muted></>) },
              { label: "Date", render: (b) => fmtDay(b.date) },
              { label: "Students", align: "center", render: (b) => (b.attended ? `${b.attended}/${b.students}` : b.students) },
              { label: "Amount", align: "right", render: (b) => (<>{inr(b.amount)}<Muted>host {inr(b.hostPayout)}</Muted></>) },
              { label: "Status", render: (b) => (<div className="space-y-1"><StatusBadge status={b.status} />{b.refundStatus && <div><StatusBadge status={b.refundStatus} /></div>}</div>) },
              { label: "", align: "right", render: (b) => (can(user, "bookings") || can(user, "finance")) && ["requested", "awaiting_payment", "confirmed"].includes(b.status) && <Btn size="sm" variant="outline" onClick={() => setSel(b)}>Manage</Btn> },
            ]}
          />
        )}
      </Card>
      <ManageBooking b={sel} onClose={() => setSel(null)} onChanged={reload} />
    </div>
  )
}

// ---------------------------------------------------------------- finance
export function RevertaFinance() {
  const once = useOnce()
  const { data, reload, error } = useApi<{ payments: AdminBooking[]; payoutsDue: AdminBooking[]; refunds: AdminBooking[]; awaiting: AdminBooking[] }>("/admin/finance")
  const [tab, setTab] = React.useState<"awaiting" | "payouts" | "payments" | "refunds">("awaiting")
  const [sel, setSel] = React.useState<AdminBooking | null>(null)
  const [ref, setRef] = React.useState("")
  // A bank transfer received for a trip the host has accepted (with an optional note), and free-text notes on any trip.
  const [payFor, setPayFor] = React.useState<AdminBooking | null>(null)
  const [payRef, setPayRef] = React.useState("")
  const [payNote, setPayNote] = React.useState("")
  const [noteFor, setNoteFor] = React.useState<AdminBooking | null>(null)
  const [noteText, setNoteText] = React.useState("")
  const [formErr, setFormErr] = React.useState("")
  if (!data) return <Loading error={error} />
  const live = data.payments.filter((p) => p.status !== "cancelled")
  const collected = live.reduce((a, p) => a + p.paidAmount, 0)
  const cost = live.reduce((a, p) => a + p.hostPayout, 0)
  const pendingRefunds = data.refunds.filter((r) => r.refundStatus !== "refunded")
  const payout = once(async () => {
    try {
      await post(`/admin/bookings/${sel!.id}/payout`, { ref })
      toast.success("Payout recorded")
      setSel(null)
      setRef("")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const recordPayment = once(async () => {
    setFormErr("")
    if (payRef.trim().length < 3) return setFormErr("Please enter the bank transfer reference (UTR, cheque or receipt number).")
    try {
      await post(`/admin/bookings/${payFor!.id}/mark-paid`, { ref: payRef, note: payNote })
      toast.success("Payment recorded. The trip is confirmed.")
      setPayFor(null)
      setPayRef("")
      setPayNote("")
      reload()
    } catch (e) {
      setFormErr((e as Error).message)
    }
  })
  const saveNote = once(async () => {
    setFormErr("")
    try {
      await patch(`/admin/bookings/${noteFor!.id}/finance-note`, { note: noteText })
      toast.success("Note saved")
      setNoteFor(null)
      reload()
    } catch (e) {
      setFormErr((e as Error).message)
    }
  })
  const notesCol = {
    label: "Notes",
    render: (b: AdminBooking) => (
      <div className="min-w-[10rem] max-w-[18rem]">
        {b.financeNote ? <div className="text-xs whitespace-pre-line line-clamp-3">{b.financeNote}</div> : null}
        <button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => { setFormErr(""); setNoteText(b.financeNote ?? ""); setNoteFor(b) }}>
          {b.financeNote ? "Edit note" : "Add note"}
        </button>
      </div>
    ),
  }
  const refundDone = once(async (b: AdminBooking) => {
    const r = window.prompt("Bank or UPI reference for the refund (optional)")
    if (r === null) return // Cancel: nothing was refunded, so do not record it
    try {
      await post(`/admin/bookings/${b.id}/refund-done`, { ref: r })
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      <PageHeader
        title="Finance"
        sub="School payments (bank transfer), host payouts and refunds."
        action={
          <Btn
            variant="outline"
            icon={Download}
            onClick={() =>
              downloadCsv(
                "green-passport-payments.csv",
                data.payments.map((p) => ({ code: p.code, school: p.schoolName, host: p.hostName, visit_date: p.date, students: p.students, attended: p.attended ?? "", listed_price: p.listedPrice, host_price: p.hostPrice, amount_paid: p.paidAmount, host_payout: p.hostPayout, reverta_share: p.revertaShare, paid_at: p.paidAt, payment_id: p.razorpayPaymentId, payout_status: p.payoutStatus, payout_ref: p.payoutRef ?? "", notes: p.financeNote ?? "", status: p.status, refund_status: p.refundStatus ?? "" })),
              )
            }
          >
            Export CSV
          </Btn>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard icon={IndianRupee} label="Collected from schools" value={inr(collected)} />
        <StatCard icon={Building2} label="Host cost" value={inr(cost)} />
        <StatCard emphasis icon={Coins} label="Net margin" value={inr(collected - cost)} />
        <StatCard icon={IndianRupee} label="Payouts due" value={inr(data.payoutsDue.reduce((a, b) => a + b.hostPayout, 0))} sub={`${data.payoutsDue.length} visits`} />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "awaiting", label: "Awaiting payment", count: data.awaiting.length }, { value: "payouts", label: "Host payouts due", count: data.payoutsDue.length }, { value: "payments", label: "All payments", count: data.payments.length }, { value: "refunds", label: "Refunds", count: pendingRefunds.length }]} />
      <Card pad={false}>
        {tab === "awaiting" && (
          <Table
            rows={data.awaiting}
            empty="No trips are waiting for a bank transfer."
            columns={[
              { label: "Trip", render: (b) => (<><div className="font-semibold">{b.code}</div><Muted>{b.schoolName}</Muted></>) },
              { label: "Host", render: (b) => b.hostName },
              { label: "Visit", render: (b) => fmtDay(b.date) },
              { label: "Amount due", align: "right", render: (b) => <b>{inr(b.amount)}</b> },
              { label: "Host accepted", render: (b) => fmtDate(b.acceptedAt) },
              notesCol,
              { label: "", align: "right", render: (b) => <Btn size="sm" onClick={() => { setFormErr(""); setPayRef(""); setPayNote(""); setPayFor(b) }}>Record payment</Btn> },
            ]}
          />
        )}
        {tab === "payouts" && <Table rows={data.payoutsDue} empty="No payouts due." columns={[{ label: "Visit", render: (b) => (<><div className="font-semibold">{b.code}</div><Muted>{fmtDay(b.date)}</Muted></>) }, { label: "Host", render: (b) => b.hostName }, { label: "Attended", align: "center", render: (b) => b.attended }, { label: "Rate", align: "right", render: (b) => inr(b.hostPrice) }, { label: "Payout", align: "right", render: (b) => <b>{inr(b.hostPayout)}</b> }, { label: "", align: "right", render: (b) => <Btn size="sm" onClick={() => setSel(b)}>Mark paid</Btn> }, notesCol]} />}
        {tab === "payments" && <Table rows={data.payments} columns={[{ label: "Trip", render: (b) => (<><div className="font-semibold">{b.code}</div><Muted>{b.razorpayPaymentId}</Muted></>) }, { label: "School", render: (b) => b.schoolName }, { label: "Paid on", render: (b) => fmtDate(b.paidAt) }, { label: "Amount", align: "right", render: (b) => inr(b.paidAmount) }, { label: "Host payout", align: "right", render: (b) => inr(b.hostPayout) }, { label: "nGreenTech", align: "right", render: (b) => inr(b.revertaShare) }, { label: "Status", render: (b) => <StatusBadge status={b.status} /> }, { label: "Payout", render: (b) => <StatusBadge status={b.payoutStatus} /> }, notesCol]} />}
        {tab === "refunds" && (
          <Table
            rows={data.refunds}
            empty="No refunds."
            columns={[
              { label: "Trip", render: (b) => (<><div className="font-semibold">{b.code}</div><Muted>{b.schoolName}</Muted></>) },
              { label: "Amount", align: "right", render: (b) => inr(b.paidAmount) },
              { label: "Reason", render: (b) => b.cancelReason ?? "Payment after cancellation" },
              { label: "Status", render: (b) => <StatusBadge status={b.refundStatus!} /> },
              { label: "", align: "right", render: (b) => (b.refundStatus === "manual_refund_required" || b.refundStatus === "failed" ? <Btn size="sm" onClick={() => refundDone(b)}>Mark refunded</Btn> : null) },
              notesCol,
            ]}
          />
        )}
      </Card>
      <Modal
        open={!!payFor}
        onClose={() => setPayFor(null)}
        title={`Record bank transfer for ${payFor?.code}`}
        footer={<><Btn variant="outline" onClick={() => setPayFor(null)}>Cancel</Btn><Btn onClick={recordPayment}>Record payment</Btn></>}
      >
        {payFor && (
          <>
            <p className="text-sm"><b>{inr(payFor.amount)}</b> from {payFor.schoolName}. Recording it confirms the trip and uses the school&apos;s credits.</p>
            <Field label="Bank transfer reference" required hint="UTR, cheque number or receipt number"><TextInput value={payRef} onChange={(e) => setPayRef(e.target.value)} /></Field>
            <Field label="Note (optional)" hint="For example: part of a combined transfer, or received on a given date."><TextArea rows={3} maxLength={500} value={payNote} onChange={(e) => setPayNote(e.target.value)} /></Field>
            <ErrorNote>{formErr}</ErrorNote>
          </>
        )}
      </Modal>
      <Modal
        open={!!noteFor}
        onClose={() => setNoteFor(null)}
        title={`Note for ${noteFor?.code}`}
        footer={<><Btn variant="outline" onClick={() => setNoteFor(null)}>Cancel</Btn><Btn onClick={saveNote}>Save note</Btn></>}
      >
        {noteFor && (
          <>
            <p className="text-sm text-muted-foreground">Only the nGreenTech finance team sees this. Use it for things like &ldquo;transfer promised for Friday&rdquo;, &ldquo;part payment received&rdquo; or &ldquo;refund sent&rdquo;.</p>
            <Field label="Note"><TextArea rows={4} maxLength={1000} value={noteText} onChange={(e) => setNoteText(e.target.value)} /></Field>
            <ErrorNote>{formErr}</ErrorNote>
          </>
        )}
      </Modal>
      <Modal open={!!sel} onClose={() => setSel(null)} title={`Pay host for ${sel?.code}`} footer={<><Btn variant="outline" onClick={() => setSel(null)}>Cancel</Btn><Btn onClick={payout}>Record payout</Btn></>}>
        {sel && (
          <>
            <p className="text-sm"><b>{inr(sel.hostPayout)}</b> to {sel.hostName} ({sel.attended} students × {inr(sel.hostPrice)}).</p>
            <Field label="Bank transfer reference (UTR)" required><TextInput value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          </>
        )}
      </Modal>
    </div>
  )
}

// ---------------------------------------------------------------- settings & audit
export function RevertaSettings() {
  const once = useOnce()
  const user = useGpUser()
  const { data, reload, error } = useApi<Settings>("/admin/settings")
  const { data: audit } = useApi<any[]>(user.role === "super_admin" ? "/admin/audit" : null)
  const [edit, setEdit] = React.useState<Settings | null>(null)
  const [err, setErr] = React.useState("")
  const router = useRouter()
  if (!data) return <Loading error={error} />
  const s = edit ?? data
  const isSuper = user.role === "super_admin"
  const set = (path: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = structuredClone(s) as any
    const keys = path.split(".")
    let o = next
    keys.slice(0, -1).forEach((k) => (o = o[k]))
    o[keys.at(-1)!] = e.target.value
    setEdit(next)
  }
  const save = once(async () => {
    setErr("")
    try {
      await put("/admin/settings", edit)
      toast.success("Settings saved")
      setEdit(null)
      reload()
      router.refresh()
    } catch (e) {
      setErr((e as Error).message)
    }
  })
  const num = (path: string, label: string, hint?: string, step?: number) => {
    const v = path.split(".").reduce((o: any, k) => o[k], s)
    return (
      <Field label={label} hint={hint}>
        <TextInput type="number" step={step} disabled={!isSuper} value={v} onChange={set(path)} />
      </Field>
    )
  }
  return (
    <div className="space-y-6">
      <PageHeader title="Programme settings" sub={isSuper ? "Changes apply immediately across Green Passport." : "Only the Super Admin can change settings."} action={isSuper && edit && <Btn onClick={save}>Save changes</Btn>} />
      <ErrorNote>{err}</ErrorNote>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Card title="Credits and trips">
          <Grid>
            {num("creditsPerKg", "nGreen Credits per kg")}
            {num("minStudents", "Minimum students per trip")}
            {num("thresholds.regular", "Credits for a regular host")}
            {num("thresholds.high", "Credits for a high-demand host")}
            {num("requestExpiryDays", "Days a host has to answer", "Requests expire after this.")}
            {num("paymentWindowDays", "Days a school has to pay", "Accepted trips expire after this.")}
          </Grid>
        </Card>
        <Card title="Tiers and pricing">
          <Grid>
            {num("tiers.silver", "Silver from (lifetime credits)")}
            {num("tiers.gold", "Gold from (lifetime credits)")}
          </Grid>
          <div className="mt-4">{num("priceMultiplier", "Listed price multiplier (internal)", "Price shown to schools = host price × this number. Never shown to schools or hosts.", 0.1)}</div>
        </Card>
      </div>
      {audit && (
        <Card title="Activity log" pad={false}>
          <Table rows={audit} columns={[{ label: "When", render: (a) => fmtDate(a.createdAt) }, { label: "User", render: (a) => a.userName ?? "System" }, { label: "Action", render: (a) => a.action }, { label: "Detail", render: (a) => <code className="text-xs text-muted-foreground break-all">{JSON.stringify(a.detail)}</code> }]} />
        </Card>
      )}
    </div>
  )
}
