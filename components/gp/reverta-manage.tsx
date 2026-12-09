"use client"
// nGreenTech admin: forms and dialogs to create, edit and manage schools, hosts, availability, users and trips.
import * as React from "react"
import { useRouter } from "next/navigation"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { can, HOST_CATEGORIES, ROLES, ROLE_LABELS, type Role } from "@/lib/gp/config"
import { fmtDate, fmtDay, get, inr, parseLatLng, patch, post, del, useApi, useOnce } from "@/lib/gp/client"
import { Badge, Btn, Card, ErrorNote, Field, Grid, Loading, Modal, Muted, Notice, Select, StatusBadge, Table, TextArea, TextInput, useForm } from "./ui"
import { CredentialsResult, LinkResult, PhotoUploader, type Credentials, type Photo } from "./shared"
import { useGpUser } from "./session"

type Link = { link?: string | null; emailed?: boolean } | null
const todayIst = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10)
const tomorrowIst = () => new Date(Date.now() + 330 * 60_000 + 86400_000).toISOString().slice(0, 10)

export const SCHOOL_FIELDS: [string, string][] = [
  ["address", "Address"],
  ["area", "Area"],
  ["pincode", "Pincode"],
  ["board", "Board"],
  ["phone", "School phone"],
  ["principalName", "Principal"],
  ["coordinatorName", "Coordinator"],
  ["coordinatorPhone", "Coordinator phone"],
  ["coordinatorEmail", "Coordinator email"],
  ["students", "Number of students"],
  ["sections", "Number of sections"],
  ["storage", "E-waste storage space"],
  ["preferredPickupDay", "Preferred pickup day"],
  ["driveFrequency", "E-waste drive frequency"],
  ["firstDriveDate", "First e-waste drive date"],
  ["billingName", "Billing name"],
  ["gstin", "GSTIN"],
]

export const HOST_FIELDS: [string, string][] = [
  ["contactPerson", "Contact person"],
  ["designation", "Designation"],
  ["phone", "Phone"],
  ["email", "Contact email"],
  ["website", "Website"],
  ["gstin", "GSTIN"],
  ["pan", "PAN"],
  ["bankAccountName", "Bank account name"],
  ["bankAccountNumber", "Bank account number"],
  ["bankIfsc", "IFSC"],
  ["availableDays", "Days available"],
]

function ProfileFields({ fields, v, set }: { fields: [string, string][]; v: Record<string, string>; set: (k: string, val: string) => void }) {
  return (
    <Grid cols={3}>
      {fields.map(([k, label]) => (
        <Field key={k} label={label}>
          <TextInput value={v[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
        </Field>
      ))}
    </Grid>
  )
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => <div className="text-sm font-semibold text-foreground pt-1">{children}</div>

// ---------------------------------------------------------------- add a school
export function AddSchool() {
  const once = useOnce()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [profile, setProfile] = React.useState<Record<string, string>>({})
  const sa = useForm({ superAdminName: "", superAdminEmail: "", superAdminPhone: "" })
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState<(Link & { orgId?: number }) | null>(null)
  const save = once(async () => {
    setErr("")
    setBusy(true)
    try {
      const r = await post<{ orgId: number; link?: string | null; emailed?: boolean }>("/admin/schools", { name, profile, ...sa.v })
      setOpen(false)
      setDone(r)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  return (
    <>
      <Btn icon={Plus} onClick={() => { setName(""); setProfile({}); sa.setV({ superAdminName: "", superAdminEmail: "", superAdminPhone: "" }); setErr(""); setOpen(true) }}>Add school</Btn>
      <Modal open={open} onClose={() => setOpen(false)} title="Add a school" wide footer={<><Btn variant="outline" onClick={() => setOpen(false)}>Cancel</Btn><Btn loading={busy} onClick={save}>Create school</Btn></>}>
        <Field label="School name" required><TextInput value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <ProfileFields fields={SCHOOL_FIELDS} v={profile} set={(k, val) => setProfile((p) => ({ ...p, [k]: val }))} />
        <SectionTitle>Super Admin</SectionTitle>
        <Muted>The first person who can sign in for this school. They get a one-time link to set their password and can then add colleagues.</Muted>
        <Grid cols={3}>
          <Field label="Name" required><TextInput value={sa.v.superAdminName} onChange={sa.set("superAdminName")} /></Field>
          <Field label="Email" required><TextInput type="email" value={sa.v.superAdminEmail} onChange={sa.set("superAdminEmail")} /></Field>
          <Field label="Phone"><TextInput value={sa.v.superAdminPhone} onChange={sa.set("superAdminPhone")} /></Field>
        </Grid>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
      <LinkResult result={done} onClose={() => { const id = done?.orgId; setDone(null); if (id) router.push(`/green-passport/reverta/schools/${id}`) }} title="School created" intro="The Super Admin can now set a password." />
    </>
  )
}

// ---------------------------------------------------------------- edit an organisation's name, contact and bank details
export function EditOrg({ orgId, type, name, profile, onSaved }: { orgId: number; type: "school" | "host"; name: string; profile: Record<string, string>; onSaved: () => void }) {
  const once = useOnce()
  const [open, setOpen] = React.useState(false)
  const [n, setN] = React.useState(name)
  const [p, setP] = React.useState<Record<string, string>>({})
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const save = once(async () => {
    setErr("")
    setBusy(true)
    try {
      await patch(`/admin/orgs/${orgId}`, { name: n, profile: p })
      toast.success("Saved")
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
      <Btn size="sm" variant="outline" icon={Pencil} onClick={() => { setN(name); setP(Object.fromEntries(Object.entries(profile ?? {}).map(([k, v]) => [k, v == null ? "" : String(v)]))); setErr(""); setOpen(true) }}>Edit details</Btn>
      <Modal open={open} onClose={() => setOpen(false)} title={type === "school" ? "Edit school details" : "Edit host details"} wide footer={<><Btn variant="outline" onClick={() => setOpen(false)}>Cancel</Btn><Btn loading={busy} onClick={save}>Save changes</Btn></>}>
        <Field label={type === "school" ? "School name" : "Organisation name"} required><TextInput value={n} onChange={(e) => setN(e.target.value)} /></Field>
        <ProfileFields fields={type === "school" ? SCHOOL_FIELDS : HOST_FIELDS} v={p} set={(k, val) => setP((s) => ({ ...s, [k]: val }))} />
        <ErrorNote>{err}</ErrorNote>
      </Modal>
    </>
  )
}

// ---------------------------------------------------------------- add a host (organisation, listing and Super Admin)
export function AddHost() {
  const once = useOnce()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const blank = { name: "", category: "research", subcategory: "", tripType: "regular", hostPrice: "", title: "", overview: "", whatYouSee: "", experience: "", duration: "", minGroup: "40", maxGroup: "60", facilities: "", siteRules: "", area: "", address: "", publish: false }
  const [v, setV] = React.useState<Record<string, any>>(blank)
  const [profile, setProfile] = React.useState<Record<string, string>>({})
  const [photos, setPhotos] = React.useState<Photo[]>([])
  const [mapText, setMapText] = React.useState("")
  const sa = useForm({ superAdminName: "", superAdminEmail: "", superAdminPhone: "" })
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState<(Link & { listingId?: number }) | null>(null)
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV((s) => ({ ...s, [k]: e.target.value }))
  const cat = HOST_CATEGORIES.find((c) => c.key === v.category)
  const save = once(async () => {
    setErr("")
    setBusy(true)
    try {
      const ll = parseLatLng(mapText)
      const r = await post<{ listingId: number; link?: string | null; emailed?: boolean }>("/admin/hosts", {
        name: v.name,
        profile,
        ...sa.v,
        listing: {
          category: v.category,
          subcategory: v.subcategory,
          tripType: v.tripType,
          hostPrice: v.hostPrice,
          status: v.publish ? "published" : "draft",
          title: v.title,
          overview: v.overview,
          whatYouSee: v.whatYouSee,
          experience: v.experience,
          duration: v.duration,
          minGroup: v.minGroup,
          maxGroup: v.maxGroup,
          facilities: v.facilities,
          siteRules: v.siteRules,
          area: v.area,
          address: v.address,
          lat: ll?.lat ?? null,
          lng: ll?.lng ?? null,
          photos: photos.map((p) => p.key),
        },
      })
      setOpen(false)
      setDone(r)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  return (
    <>
      <Btn icon={Plus} onClick={() => { setV(blank); setProfile({}); setPhotos([]); setMapText(""); sa.setV({ superAdminName: "", superAdminEmail: "", superAdminPhone: "" }); setErr(""); setOpen(true) }}>Add host</Btn>
      <Modal open={open} onClose={() => setOpen(false)} title="Add a host" wide footer={<><Btn variant="outline" onClick={() => setOpen(false)}>Cancel</Btn><Btn loading={busy} onClick={save}>Create host</Btn></>}>
        <SectionTitle>Organisation</SectionTitle>
        <Field label="Organisation name" required hint="Private until a school has paid for a visit."><TextInput value={v.name} onChange={set("name")} /></Field>
        <ProfileFields fields={HOST_FIELDS} v={profile} set={(k, val) => setProfile((p) => ({ ...p, [k]: val }))} />
        <SectionTitle>Super Admin</SectionTitle>
        <Grid cols={3}>
          <Field label="Name" required><TextInput value={sa.v.superAdminName} onChange={sa.set("superAdminName")} /></Field>
          <Field label="Email" required><TextInput type="email" value={sa.v.superAdminEmail} onChange={sa.set("superAdminEmail")} /></Field>
          <Field label="Phone"><TextInput value={sa.v.superAdminPhone} onChange={sa.set("superAdminPhone")} /></Field>
        </Grid>
        <SectionTitle>Listing</SectionTitle>
        <Grid>
          <Field label="Category" required><Select value={v.category} onChange={(e) => setV((s) => ({ ...s, category: e.target.value, subcategory: "" }))} options={HOST_CATEGORIES.map((c) => ({ value: c.key, label: c.name }))} /></Field>
          <Field label="Subcategory" required><Select value={v.subcategory} onChange={set("subcategory")} placeholder="Choose" options={[...(cat?.subs ?? [])]} /></Field>
          <Field label="Host type" hint="High-demand hosts need more credits per trip."><Select value={v.tripType} onChange={set("tripType")} options={[{ value: "regular", label: "Regular" }, { value: "high", label: "High-demand" }]} /></Field>
          <Field label="Host price per student (₹)" required hint="Schools see double this amount."><TextInput type="number" min={1} value={v.hostPrice} onChange={set("hostPrice")} /></Field>
        </Grid>
        <Field label="Listing title" required hint="Don't include the organisation's name."><TextInput maxLength={80} value={v.title} onChange={set("title")} /></Field>
        <Field label="Overview" required><TextArea rows={3} value={v.overview} onChange={set("overview")} /></Field>
        <Grid>
          <Field label="What students will see" hint="One per line."><TextArea rows={3} value={v.whatYouSee} onChange={set("whatYouSee")} /></Field>
          <Field label="What students will experience" hint="One per line."><TextArea rows={3} value={v.experience} onChange={set("experience")} /></Field>
          <Field label="Facilities" hint="One per line."><TextArea rows={3} value={v.facilities} onChange={set("facilities")} /></Field>
          <Field label="Site rules" hint="One per line."><TextArea rows={3} value={v.siteRules} onChange={set("siteRules")} /></Field>
        </Grid>
        <Grid cols={3}>
          <Field label="Duration"><TextInput value={v.duration} onChange={set("duration")} placeholder="2 hours" /></Field>
          <Field label="Minimum group"><TextInput type="number" min={40} value={v.minGroup} onChange={set("minGroup")} /></Field>
          <Field label="Maximum group"><TextInput type="number" min={40} value={v.maxGroup} onChange={set("maxGroup")} /></Field>
        </Grid>
        <Grid>
          <Field label="Area (shown publicly)" required><TextInput value={v.area} onChange={set("area")} /></Field>
          <Field label="Full address (private)" required><TextInput value={v.address} onChange={set("address")} /></Field>
        </Grid>
        <Field label="Map location" hint="Paste a Google Maps link or latitude, longitude."><TextInput value={mapText} onChange={(e) => setMapText(e.target.value)} /></Field>
        <Field label="Photos"><PhotoUploader photos={photos} onChange={setPhotos} uploadPath="/admin/photo" /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-[var(--primary)]" checked={v.publish} onChange={(e) => setV((s) => ({ ...s, publish: e.target.checked }))} /> Publish now (visible to schools; needs at least one photo)
        </label>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
      <LinkResult result={done} onClose={() => { const id = done?.listingId; setDone(null); if (id) router.push(`/green-passport/reverta/hosts/${id}`) }} title="Host created" intro="The Super Admin can now set a password. Add available dates on the listing page." />
    </>
  )
}

// ---------------------------------------------------------------- availability of a listing
export function SlotsManager({ listingId, slots, onChanged }: { listingId: number; slots: any[]; onChanged: () => void }) {
  const once = useOnce()
  const user = useGpUser()
  const editable = can(user, "listings")
  const f = useForm({ date: tomorrowIst(), startTime: "10:00", endTime: "12:00", repeatWeeks: "1" })
  const [busy, setBusy] = React.useState(false)
  const add = once(async () => {
    setBusy(true)
    try {
      const r = await post<{ created: number; skipped: number }>(`/admin/listings/${listingId}/slots`, f.v)
      toast.success(`${r.created} date${r.created === 1 ? "" : "s"} added${r.skipped ? `, ${r.skipped} already existed` : ""}`)
      onChanged()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  const remove = once(async (id: number) => {
    try {
      await del(`/admin/listings/${listingId}/slots/${id}`)
      onChanged()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      {editable && (
        <div className="p-4 border-b border-border/70 flex flex-wrap items-end gap-3">
          <Field label="Date"><TextInput type="date" min={tomorrowIst()} value={f.v.date} onChange={f.set("date")} className="w-44" /></Field>
          <Field label="From"><TextInput type="time" value={f.v.startTime} onChange={f.set("startTime")} className="w-32" /></Field>
          <Field label="To"><TextInput type="time" value={f.v.endTime} onChange={f.set("endTime")} className="w-32" /></Field>
          <Field label="Repeat weekly for"><Select className="w-44" value={f.v.repeatWeeks} onChange={f.set("repeatWeeks")} options={[1, 2, 4, 8, 12, 26].map((n) => ({ value: String(n), label: n === 1 ? "1 week (once)" : `${n} weeks` }))} /></Field>
          <Btn icon={Plus} loading={busy} onClick={add}>Add dates</Btn>
        </div>
      )}
      <Table
        rows={slots}
        empty="No dates yet."
        columns={[
          { label: "Date", render: (x: any) => fmtDay(x.date) },
          { label: "Time", render: (x: any) => `${x.startTime} to ${x.endTime}` },
          { label: "Status", render: (x: any) => <StatusBadge status={x.status} /> },
          { label: "", align: "right", render: (x: any) => editable && ["open", "blocked"].includes(x.status) && x.date >= todayIst() && <Btn size="sm" variant="outline" icon={Trash2} className="text-destructive" onClick={() => remove(x.id)}>Remove</Btn> },
        ]}
      />
    </div>
  )
}

// ---------------------------------------------------------------- users of any organisation
export function OrgUsersManager({ orgId, orgType, users, onChanged }: { orgId: number; orgType: "school" | "host"; users: any[]; onChanged: () => void }) {
  const once = useOnce()
  const me = useGpUser()
  const manage = can(me, "orgs")
  const [adding, setAdding] = React.useState(false)
  const [link, setLink] = React.useState<Link>(null)
  const [cred, setCred] = React.useState<Credentials | null>(null)
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const roles = ROLES[orgType]
  const f = useForm({ name: "", email: "", phone: "", role: "admin" as string })
  const add = once(async () => {
    setErr("")
    setBusy(true)
    try {
      setLink(await post(`/admin/orgs/${orgId}/users`, f.v))
      setAdding(false)
      f.setV({ name: "", email: "", phone: "", role: "admin" })
      onChanged()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  const update = once(async (u: any, body: { role?: string; active?: boolean }) => {
    try {
      await patch(`/admin/orgs/${orgId}/users/${u.id}`, body)
      toast.success("User updated")
      onChanged()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const tempPassword = once(async (u: any) => {
    if (!window.confirm(`Issue a new temporary password for ${u.name}? Their current password will stop working immediately.`)) return
    try {
      setCred(await post(`/admin/orgs/${orgId}/users/${u.id}/temp-password`))
      onChanged()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const reset = once(async (u: any) => {
    try {
      setLink(await post(`/admin/orgs/${orgId}/users/${u.id}/reset-password`))
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  return (
    <div>
      {manage && (
        <div className="p-4 border-b border-border/70 flex justify-end">
          <Btn size="sm" icon={Plus} onClick={() => { setErr(""); setAdding(true) }}>Add user</Btn>
        </div>
      )}
      <Table
        rows={users}
        columns={[
          { label: "Name", render: (u) => (<><div className="font-semibold">{u.name}</div><Muted>{u.email}{u.phone ? ` · ${u.phone}` : ""}</Muted></>) },
          { label: "Role", render: (u) => (manage ? <Select className="h-9 w-40" value={u.role} onChange={(e) => update(u, { role: e.target.value })} options={roles.map((r) => ({ value: r, label: ROLE_LABELS[r as Role] }))} /> : <Badge tone="green">{ROLE_LABELS[u.role as Role]}</Badge>) },
          { label: "Status", render: (u) => (u.active ? u.hasPassword === false ? <Badge tone="amber">Invited</Badge> : u.mustChangePassword ? <Badge tone="amber">Temporary password</Badge> : <StatusBadge status="active" /> : <StatusBadge status="suspended" label="Deactivated" />) },
          { label: "Last sign-in", render: (u) => <Muted>{u.lastLoginAt ? fmtDate(u.lastLoginAt) : "Never"}</Muted> },
          {
            label: "",
            align: "right",
            render: (u) =>
              manage && (
                <div className="flex justify-end gap-2">
                  <Btn size="sm" variant="outline" onClick={() => tempPassword(u)}>Temporary password</Btn>
                  <Btn size="sm" variant="outline" onClick={() => reset(u)}>{u.hasPassword === false ? "Resend invite" : "Send sign-in link"}</Btn>
                  <Btn size="sm" variant="outline" className={u.active ? "text-destructive" : ""} onClick={() => update(u, { active: !u.active })}>{u.active ? "Deactivate" : "Activate"}</Btn>
                </div>
              ),
          },
        ]}
      />
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a user" footer={<><Btn variant="outline" onClick={() => setAdding(false)}>Cancel</Btn><Btn loading={busy} onClick={add}>Add and send invite</Btn></>}>
        <Field label="Full name" required><TextInput value={f.v.name} onChange={f.set("name")} /></Field>
        <Field label="Email" required><TextInput type="email" value={f.v.email} onChange={f.set("email")} /></Field>
        <Field label="Phone"><TextInput value={f.v.phone} onChange={f.set("phone")} /></Field>
        <Field label="Role" required><Select value={f.v.role} onChange={f.set("role")} options={roles.map((r) => ({ value: r, label: ROLE_LABELS[r as Role] }))} /></Field>
        <Muted>They get a one-time link to set their own password.</Muted>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
      <LinkResult result={link} onClose={() => setLink(null)} title="Sign-in link" intro="The user can now set a password." />
      <CredentialsResult result={cred} onClose={() => setCred(null)} title="Temporary password issued" />
    </div>
  )
}

// ---------------------------------------------------------------- book a trip for a school
export function NewTrip({ schoolId, schoolName, available, onDone }: { schoolId: number; schoolName: string; available: number; onDone: () => void }) {
  const once = useOnce()
  const { data: hosts, error } = useApi<any[]>("/admin/hosts")
  const [open, setOpen] = React.useState(false)
  const [listingId, setListingId] = React.useState("")
  const [slots, setSlots] = React.useState<any[] | null>(null)
  const f = useForm({ slotId: "", students: "40", teachers: "2", notes: "" })
  const [err, setErr] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const choices = (hosts ?? []).filter((h) => h.status === "published" && h.orgStatus === "active")
  const pick = async (id: string) => {
    setListingId(id)
    f.setV((s) => ({ ...s, slotId: "" }))
    setSlots(null)
    if (!id) return
    try {
      const l = await get<any>(`/admin/listings/${id}`)
      setSlots(l.slots.filter((s: any) => s.status === "open" && s.date >= tomorrowIst()))
    } catch (e) {
      setErr((e as Error).message)
    }
  }
  const chosen = choices.find((h) => String(h.id) === listingId)
  const save = once(async () => {
    setErr("")
    setBusy(true)
    try {
      const r = await post<{ code: string }>(`/admin/schools/${schoolId}/trips`, { listingId, ...f.v })
      toast.success(`Trip ${r.code} requested. Respond for the host from Trips and bookings.`)
      setOpen(false)
      onDone()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  return (
    <>
      <Btn size="sm" variant="outline" icon={Plus} onClick={() => { setListingId(""); setSlots(null); f.setV({ slotId: "", students: "40", teachers: "2", notes: "" }); setErr(""); setOpen(true) }}>Book a trip</Btn>
      <Modal open={open} onClose={() => setOpen(false)} title={`Book a trip for ${schoolName}`} footer={<><Btn variant="outline" onClick={() => setOpen(false)}>Cancel</Btn><Btn loading={busy} disabled={!listingId || !f.v.slotId} onClick={save}>Request trip</Btn></>}>
        <Notice>The school has {available} available credits. The trip uses the school&apos;s credits and follows the normal flow: the host accepts, then payment confirms it.</Notice>
        {!hosts ? (
          <Loading error={error} />
        ) : (
          <>
            <Field label="Host" required>
              <Select value={listingId} onChange={(e) => pick(e.target.value)} placeholder="Choose a host" options={choices.map((h) => ({ value: h.id, label: `${h.orgName} · ${h.title} (${h.openSlots} open date${h.openSlots === 1 ? "" : "s"})` }))} />
            </Field>
            {listingId && (
              <Field label="Date" required hint={chosen ? `${inr(chosen.listedPrice)} per student, ${chosen.minGroup} to ${chosen.maxGroup} students` : undefined}>
                {!slots ? <Muted>Loading dates…</Muted> : slots.length === 0 ? <Notice tone="warn">This host has no open dates. Add some on the listing page first.</Notice> : <Select value={f.v.slotId} onChange={f.set("slotId")} placeholder="Choose a date" options={slots.map((s) => ({ value: s.id, label: `${fmtDay(s.date)} · ${s.startTime} to ${s.endTime}` }))} />}
              </Field>
            )}
            <Grid>
              <Field label="Students" required><TextInput type="number" min={1} value={f.v.students} onChange={f.set("students")} /></Field>
              <Field label="Teachers"><TextInput type="number" min={0} value={f.v.teachers} onChange={f.set("teachers")} /></Field>
            </Grid>
            <Field label="Notes for the host"><TextArea rows={2} value={f.v.notes} onChange={f.set("notes")} /></Field>
          </>
        )}
        <ErrorNote>{err}</ErrorNote>
      </Modal>
    </>
  )
}

// ---------------------------------------------------------------- manage one booking on behalf of the school or host
export function ManageBooking({ b, onClose, onChanged }: { b: any | null; onClose: () => void; onChanged: () => void }) {
  const user = useGpUser()
  const [ref, setRef] = React.useState("")
  const [attended, setAttended] = React.useState("")
  const [note, setNote] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [busy, setBusy] = React.useState("")
  const [err, setErr] = React.useState("")
  React.useEffect(() => {
    setRef("")
    setNote("")
    setReason("")
    setErr("")
    setAttended(b ? String(b.students) : "")
  }, [b?.id])
  if (!b) return <Modal open={false} onClose={onClose} title="" children={null} />
  const run = async (key: string, fn: () => Promise<unknown>, ok: string) => {
    if (busy) return // one action at a time: Accept and Decline (or Cancel and Complete) must never both go out
    setErr("")
    setBusy(key)
    try {
      await fn()
      toast.success(ok)
      onChanged()
      onClose()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy("")
    }
  }
  const canBook = can(user, "bookings")
  const canPay = can(user, "finance")
  const visitPassed = b.date <= todayIst()
  return (
    <Modal open onClose={onClose} title={`${b.code} · ${b.schoolName}`} wide>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status={b.status} />
        {b.refundStatus && <StatusBadge status={b.refundStatus} />}
        <span className="text-muted-foreground">{b.hostName} · {fmtDay(b.date)} · {b.students} students · {inr(b.amount)}</span>
      </div>

      {canBook && b.status === "requested" && (
        <Card title="Answer for the host" sub="Use this when the host has replied by phone or message.">
          <Field label="Note to the school (optional)"><TextInput value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <div className="flex gap-2 mt-3">
            <Btn loading={busy === "accept"} onClick={() => run("accept", () => post(`/admin/bookings/${b.id}/respond`, { accept: true, note }), "Accepted for the host")}>Accept</Btn>
            <Btn variant="outline" className="text-destructive" loading={busy === "decline"} onClick={() => run("decline", () => post(`/admin/bookings/${b.id}/respond`, { accept: false, note }), "Declined for the host")}>Decline</Btn>
          </div>
        </Card>
      )}

      {canPay && b.status === "awaiting_payment" && (
        <Card title="Record a bank transfer received" sub={`Bank transfer, cheque or cash for ${inr(b.amount)}. This confirms the trip and uses the school's credits.`}>
          <Field label="Reference" required hint="UTR, cheque number or receipt number"><TextInput value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          <div className="mt-3"><Btn disabled={ref.trim().length < 3} loading={busy === "pay"} onClick={() => run("pay", () => post(`/admin/bookings/${b.id}/mark-paid`, { ref }), "Payment recorded. Trip confirmed.")}>Record payment and confirm</Btn></div>
        </Card>
      )}

      {canBook && b.status === "confirmed" && (
        <Card title="Mark the visit completed" sub={visitPassed ? "Enter how many students attended. The host payout is due after this." : "Available on or after the visit date."}>
          <Field label="Students who attended" hint={`Booked for ${b.students}`}><TextInput type="number" min={1} max={b.students} value={attended} onChange={(e) => setAttended(e.target.value)} /></Field>
          <div className="mt-3"><Btn disabled={!visitPassed} loading={busy === "done"} onClick={() => run("done", () => post(`/admin/bookings/${b.id}/complete`, { attended, note }), "Visit marked completed")}>Mark completed</Btn></div>
        </Card>
      )}

      {canBook && ["requested", "awaiting_payment", "confirmed"].includes(b.status) && (
        <Card title="Cancel this trip">
          {b.paidAt && <Notice tone="warn">This trip is paid. The school&apos;s {b.creditsCost} credits will be returned and {inr(b.paidAmount)} refunded by bank transfer (record it under Finance once sent).</Notice>}
          <Field label="Reason (shared with the school and host)" required><TextArea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <div className="mt-3"><Btn variant="destructive" disabled={reason.trim().length < 3} loading={busy === "cancel"} onClick={() => run("cancel", () => post(`/admin/bookings/${b.id}/cancel`, { reason }), "Trip cancelled")}>Cancel trip</Btn></div>
        </Card>
      )}
      {!["requested", "awaiting_payment", "confirmed"].includes(b.status) && <Muted>This trip is {b.status}. There is nothing more to manage.</Muted>}
      <ErrorNote>{err}</ErrorNote>
    </Modal>
  )
}
