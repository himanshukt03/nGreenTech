"use client"
import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ImagePlus, Lock, MapPin, Trash2, Users } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { ROLE_DESCRIPTIONS, ROLE_LABELS, type OrgType, type Role } from "@/lib/gp/config"
import { fmtDate, inr, patch, post, tripTypeLabel, uploadPhoto, useApi, useOnce } from "@/lib/gp/client"
import { Badge, Btn, Card, ErrorNote, Field, Loading, Modal, Notice, PageHeader, Select, StatusBadge, Table, TextInput, useForm, Muted, KV } from "./ui"
import { useGpUser } from "./session"

// ---------------------------------------------------------------- listing card (school explore + public page)
export type ListingSummary = {
  id: number
  categoryName: string
  subcategory: string
  tripType: string
  title: string
  area: string
  cover: string | null
  overview?: string
  unlocked?: boolean
  shortfall?: number
  creditsNeeded?: number
  pricePerStudent?: number
  openSlotCount?: number
  /** Shown on the public page when the host's listing is paused in the admin panel. */
  closed?: boolean
}

export function ListingCard({ l, href, showPrice, onOpen }: { l: ListingSummary; href?: string; showPrice?: boolean; onOpen?: () => void }) {
  const locked = l.unlocked === false
  const closed = l.closed === true
  const body = (
    <div className={cn("group h-full bg-card rounded-2xl border border-border/80 overflow-hidden shadow-xs transition-all", href && !locked && !closed && "hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-md", closed && "bg-card/70")}>
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {l.cover ? (
          <img src={l.cover} alt="" loading="lazy" className={cn("w-full h-full object-cover", locked && "blur-md scale-110 grayscale-[30%]", closed && "grayscale opacity-60")} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-primary/5 text-primary/40">
            <ImagePlus className="w-7 h-7" />
          </div>
        )}
        <span className={cn("absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold", l.tripType === "high" ? "bg-foreground text-background" : "bg-card/95 text-foreground")}>{tripTypeLabel(l.tripType)}</span>
        {closed && <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-foreground/85 text-background">Closed</span>}
        {locked && (
          <div className="absolute inset-0 bg-foreground/45 flex flex-col items-center justify-center gap-3 text-center p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card/95 text-foreground shadow-md">
              <Lock className="w-5 h-5" />
            </span>
            <span className="px-3 py-1 rounded-full bg-card text-foreground text-xs font-semibold shadow-sm">{l.shortfall} more credits to unveil</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="text-xs text-muted-foreground truncate">
          {l.categoryName} · {l.subcategory}
        </div>
        <h3 className={cn("font-semibold mt-1 leading-snug line-clamp-2", closed ? "text-foreground/60" : "text-foreground")}>{l.title}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1.5">
          <MapPin className="w-3.5 h-3.5" />
          {l.area || "Bengaluru"}
        </div>
        {showPrice && !locked && l.pricePerStudent !== undefined && (
          <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-between text-sm">
            <span>
              <b className="text-foreground">{inr(l.pricePerStudent)}</b> <span className="text-muted-foreground text-xs">per student</span>
            </span>
            <span className="text-xs text-primary font-medium">{l.openSlotCount ? `${l.openSlotCount} dates open` : "No dates yet"}</span>
          </div>
        )}
        {showPrice && locked && <div className="mt-3 pt-3 border-t border-border/60 text-xs text-muted-foreground">Needs {l.creditsNeeded} nGreen Credits</div>}
      </div>
    </div>
  )
  if (onOpen)
    return (
      <button type="button" onClick={onOpen} aria-haspopup="dialog" className="block h-full w-full text-left rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer hover:[&>div]:border-primary/40 hover:[&>div]:-translate-y-0.5 hover:[&>div]:shadow-md">
        {body}
      </button>
    )
  return href && !locked ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  )
}

// ---------------------------------------------------------------- listing detail sections
const asLines = (v: string[] | string | undefined) => (Array.isArray(v) ? v : String(v ?? "").split("\n").map((x) => x.trim()).filter(Boolean))

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((t, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
          <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          {t}
        </li>
      ))}
    </ul>
  )
}

export function ListingSections({ l }: { l: { overview?: string; duration?: string; minGroup?: number; maxGroup?: number; area?: string; whatYouSee?: string[] | string; experience?: string[] | string; facilities?: string[] | string; siteRules?: string[] | string } }) {
  const blocks: [string, string[]][] = [
    ["What students will see", asLines(l.whatYouSee)],
    ["What students will experience and learn", asLines(l.experience)],
    ["Facilities", asLines(l.facilities)],
    ["Site rules", asLines(l.siteRules)],
  ]
  return (
    <div className="divide-y divide-border/70">
      <div className="pb-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">About this visit</h3>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{l.overview}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-muted-foreground">
          {l.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary" /> {l.duration}
            </span>
          )}
          {l.minGroup && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-primary" /> {l.minGroup}–{l.maxGroup} students
            </span>
          )}
          {l.area && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary" /> {l.area}
            </span>
          )}
        </div>
      </div>
      {blocks
        .filter(([, items]) => items.length)
        .map(([title, items]) => (
          <div key={title} className="py-6">
            <h3 className="text-base font-semibold text-foreground mb-3">{title}</h3>
            <Checklist items={items} />
          </div>
        ))}
    </div>
  )
}

// ---------------------------------------------------------------- photo uploader
export type Photo = { key: string; url: string }

export function PhotoUploader({ photos, onChange, uploadPath, max = 10 }: { photos: Photo[]; onChange: (p: Photo[]) => void; uploadPath: string; max?: number }) {
  const [busy, setBusy] = React.useState(false)
  const [err, setErr] = React.useState("")
  const add = async (files: FileList | null) => {
    if (!files?.length) return
    setErr("")
    setBusy(true)
    try {
      const next = [...photos]
      for (const f of Array.from(files).slice(0, max - photos.length)) next.push(await uploadPhoto(uploadPath, f))
      onChange(next)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const move = (i: number, d: number) => {
    const next = [...photos]
    const [x] = next.splice(i, 1)
    next.splice(i + d, 0, x)
    onChange(next)
  }
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {photos.map((p, i) => (
          <div key={p.key} className="relative aspect-[4/3] rounded-xl overflow-hidden border border-border bg-muted">
            <img src={p.url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            {i === 0 && <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold">Cover</span>}
            <div className="absolute bottom-1.5 right-1.5 flex gap-1">
              {i > 0 && (
                <button type="button" onClick={() => move(i, -1)} className="w-7 h-7 rounded-lg bg-card/95 flex items-center justify-center" aria-label="Move left">
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
              {i < photos.length - 1 && (
                <button type="button" onClick={() => move(i, 1)} className="w-7 h-7 rounded-lg bg-card/95 flex items-center justify-center" aria-label="Move right">
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button type="button" onClick={() => onChange(photos.filter((_, j) => j !== i))} className="w-7 h-7 rounded-lg bg-card/95 text-destructive flex items-center justify-center" aria-label="Remove">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {photos.length < max && (
          <label className={cn("aspect-[4/3] rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 flex flex-col items-center justify-center gap-1.5 text-sm font-medium text-primary cursor-pointer transition-colors", busy && "opacity-60 pointer-events-none")}>
            <ImagePlus className="w-5 h-5" />
            {busy ? "Uploading…" : "Add photos"}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => add(e.target.files)} disabled={busy} />
          </label>
        )}
      </div>
      <Muted>
        Up to {max} photos. The first one is the cover. Please avoid your organisation&apos;s name or signboards: names stay hidden until a booking is confirmed.
      </Muted>
      <ErrorNote>{err}</ErrorNote>
    </div>
  )
}

// ---------------------------------------------------------------- link fallback when email is not configured
export function LinkResult({ result, onClose, title, intro }: { result: { link?: string | null; emailed?: boolean } | null; onClose: () => void; title: string; intro: string }) {
  return (
    <Modal open={!!result} onClose={onClose} title={title} footer={<Btn onClick={onClose}>Done</Btn>}>
      {result?.emailed ? (
        <Notice tone="ok">{intro} We have emailed the link.</Notice>
      ) : (
        <>
          <Notice tone="warn">Email is not set up yet, so please share this one-time link securely (for example on WhatsApp to the right person). Anyone with the link can use it.</Notice>
          <div className="flex gap-2">
            <TextInput readOnly value={result?.link ?? ""} onFocus={(e) => e.target.select()} />
            <Btn
              variant="outline"
              onClick={() => {
                navigator.clipboard?.writeText(result?.link ?? "")
                toast.success("Link copied")
              }}
            >
              Copy
            </Btn>
          </div>
        </>
      )}
    </Modal>
  )
}

// ---------------------------------------------------------------- temporary password hand-over
export type Credentials = { email: string; tempPassword: string; emailed: boolean }

/** Shows a freshly issued temporary password to the admin (it is also emailed when email is set up). */
export function CredentialsResult({ result, onClose, title }: { result: Credentials | null; onClose: () => void; title: string }) {
  return (
    <Modal open={!!result} onClose={onClose} title={title} footer={<Btn onClick={onClose}>Done</Btn>}>
      {result?.emailed ? (
        <Notice tone="ok">We have emailed these sign-in details to {result.email}.</Notice>
      ) : (
        <Notice tone="warn">Email is not set up yet, so please share these details securely (for example on WhatsApp to the right person).</Notice>
      )}
      {result && (
        <div className="rounded-xl border border-border bg-muted/40 divide-y divide-border">
          {[
            ["Sign-in email", result.email],
            ["Temporary password", result.tempPassword],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className={`mt-0.5 font-semibold break-all ${label === "Temporary password" ? "font-mono text-lg tracking-wide" : "text-sm"}`}>{value}</div>
              </div>
              <Btn
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard?.writeText(value)
                  toast.success("Copied")
                }}
              >
                Copy
              </Btn>
            </div>
          ))}
        </div>
      )}
      <Muted>They will be asked to choose their own password the first time they sign in. This password is shown only now, so copy it if you need it.</Muted>
    </Modal>
  )
}

// ---------------------------------------------------------------- users & roles (every organisation)
type OrgUser = { id: number; name: string; email: string; role: Role; active: boolean; lastLoginAt: string | null; hasPassword: boolean }

export function UsersPage() {
  const once = useOnce()
  const me = useGpUser()
  const { data, error, reload } = useApi<{ users: OrgUser[]; roles: Role[] }>("/org/users")
  const [adding, setAdding] = React.useState(false)
  const [result, setResult] = React.useState<{ link?: string | null; emailed?: boolean } | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [err, setErr] = React.useState("")
  const f = useForm({ name: "", email: "", phone: "", role: "admin" })
  const isSuper = me.role === "super_admin"
  const desc = ROLE_DESCRIPTIONS[me.orgType as OrgType]

  const add = once(async () => {
    setErr("")
    setBusy(true)
    try {
      setResult(await post("/org/users", f.v))
      setAdding(false)
      f.setV({ name: "", email: "", phone: "", role: "admin" })
      reload()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  })
  const update = once(async (u: OrgUser, body: Partial<OrgUser>) => {
    try {
      await patch(`/org/users/${u.id}`, body)
      toast.success("User updated")
      reload()
    } catch (e) {
      toast.error((e as Error).message)
    }
  })
  const reset = once(async (u: OrgUser) => {
    try {
      setResult(await post(`/org/users/${u.id}/reset-password`))
    } catch (e) {
      toast.error((e as Error).message)
    }
  })

  return (
    <div>
      <PageHeader title="Users and roles" sub={`People who can sign in for ${me.orgName}. Only your Super Admin can add users and assign roles.`} action={isSuper && <Btn onClick={() => setAdding(true)}>Add user</Btn>} />
      {!isSuper && <Notice className="mb-5">Only your Super Admin can add users or change roles.</Notice>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {(data?.roles ?? []).map((r) => (
          <div key={r} className="rounded-xl border border-border/80 bg-card p-4">
            <div className="text-sm font-semibold text-foreground">{ROLE_LABELS[r]}</div>
            <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{desc[r]}</div>
          </div>
        ))}
      </div>
      <ErrorNote>{error}</ErrorNote>
      <Card pad={false}>
        {!data ? (
          <Loading />
        ) : (
          <Table
            rows={data.users}
            columns={[
              {
                label: "Name",
                render: (u) => (
                  <>
                    <div className="font-semibold">
                      {u.name}
                      {u.id === me.id && <span className="text-muted-foreground font-normal"> (you)</span>}
                    </div>
                    <Muted>{u.email}</Muted>
                  </>
                ),
              },
              {
                label: "Role",
                render: (u) =>
                  isSuper && u.id !== me.id ? (
                    <Select className="h-9 w-40" value={u.role} onChange={(e) => update(u, { role: e.target.value as Role })} options={data.roles.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} />
                  ) : (
                    <Badge tone="green">{ROLE_LABELS[u.role]}</Badge>
                  ),
              },
              { label: "Status", render: (u) => (u.active ? u.hasPassword ? <StatusBadge status="active" /> : <Badge tone="amber">Invited</Badge> : <StatusBadge status="suspended" label="Deactivated" />) },
              { label: "Last sign-in", render: (u) => <Muted>{u.lastLoginAt ? fmtDate(u.lastLoginAt) : "Never"}</Muted> },
              {
                label: "",
                align: "right",
                render: (u) =>
                  isSuper &&
                  u.id !== me.id && (
                    <div className="flex justify-end gap-2">
                      <Btn size="sm" variant="outline" onClick={() => reset(u)}>
                        {u.hasPassword ? "Reset password" : "Resend invite"}
                      </Btn>
                      <Btn size="sm" variant="outline" className={u.active ? "text-destructive" : ""} onClick={() => update(u, { active: !u.active })}>
                        {u.active ? "Deactivate" : "Activate"}
                      </Btn>
                    </div>
                  ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a user"
        footer={
          <>
            <Btn variant="outline" onClick={() => setAdding(false)}>
              Cancel
            </Btn>
            <Btn loading={busy} onClick={add}>
              Add and send invite
            </Btn>
          </>
        }
      >
        <Field label="Full name" required>
          <TextInput value={f.v.name} onChange={f.set("name")} />
        </Field>
        <Field label="Email" required>
          <TextInput type="email" value={f.v.email} onChange={f.set("email")} />
        </Field>
        <Field label="Phone">
          <TextInput value={f.v.phone} onChange={f.set("phone")} />
        </Field>
        <Field label="Role" required hint={desc[f.v.role as Role]}>
          <Select value={f.v.role} onChange={f.set("role")} options={(data?.roles ?? []).map((r) => ({ value: r, label: ROLE_LABELS[r] }))} />
        </Field>
        <Muted>They will receive a one-time link to set their own password.</Muted>
        <ErrorNote>{err}</ErrorNote>
      </Modal>
      <LinkResult result={result} onClose={() => setResult(null)} title="Sign-in link" intro="The user can now set their password." />
    </div>
  )
}

export { KV }
