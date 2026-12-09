"use client"
// Green Passport UI kit — built on the shadcn design language (shadcn tokens, rounded-xl/2xl, emerald primary).
import * as React from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, ImagePlus, Info, Loader2, MapPin, X, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// ---------------------------------------------------------------- typography
export function Eyebrow({ children, center, className }: { children: React.ReactNode; center?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 mb-4", center && "justify-center", className)}>
      <div className="w-8 h-0.5 bg-primary rounded-full" />
      <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-wider">{children}</span>
      {center && <div className="w-8 h-0.5 bg-primary rounded-full" />}
    </div>
  )
}

export function PageHeader({ title, sub, action, back }: { title: string; sub?: React.ReactNode; action?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-3">
          <ChevronLeft className="w-4 h-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-[28px] font-semibold text-foreground tracking-tight leading-tight">{title}</h1>
          {sub && <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">{sub}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- buttons
type BtnProps = React.ComponentProps<typeof Button> & { loading?: boolean; icon?: LucideIcon }
export function Btn({ className, loading, icon: Icon, children, disabled, size, ...props }: BtnProps) {
  return (
    <Button
      className={cn("rounded-xl font-medium", size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4", className)}
      disabled={loading || disabled}
      size={size}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon ? <Icon className="w-4 h-4" /> : null}
      {children}
    </Button>
  )
}

export function BtnLink({ href, children, variant = "default", className, icon: Icon }: { href: string; children: React.ReactNode; variant?: "default" | "outline" | "ghost"; className?: string; icon?: LucideIcon }) {
  return (
    <Button asChild variant={variant} className={cn("rounded-xl h-10 px-4 font-medium", className)}>
      <Link href={href}>
        {Icon && <Icon className="w-4 h-4" />}
        {children}
      </Link>
    </Button>
  )
}

// ---------------------------------------------------------------- surfaces
export function Card({ title, action, children, className, pad = true, sub }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; pad?: boolean; sub?: React.ReactNode }) {
  return (
    <section className={cn("bg-card rounded-2xl border border-border/80 shadow-xs", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border/70">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-semibold text-foreground">{title}</h2>}
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  )
}

export function StatCard({ label, value, sub, icon: Icon, emphasis }: { label: string; value: React.ReactNode; sub?: React.ReactNode; icon?: LucideIcon; emphasis?: boolean }) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 min-w-0" data-icon={Icon ? "1" : undefined}>
      <div className="text-[13px] text-muted-foreground">{label}</div>
      <div className={cn("mt-2 text-2xl sm:text-[28px] font-semibold leading-none tabular-nums tracking-tight", emphasis ? "text-primary" : "text-foreground")}>{value}</div>
      {sub && <div className="mt-2 text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

// ---------------------------------------------------------------- badges
const STATUS: Record<string, [string, "green" | "amber" | "blue" | "grey" | "dark" | "red"]> = {
  requested: ["Awaiting host", "amber"],
  awaiting_payment: ["Awaiting payment", "amber"],
  confirmed: ["Confirmed", "green"],
  completed: ["Completed", "dark"],
  cancelled: ["Cancelled", "grey"],
  declined: ["Not accepted", "grey"],
  expired: ["Expired", "grey"],
  new: ["New", "amber"],
  detailed_sent: ["Form sent", "blue"],
  detailed_submitted: ["Ready to review", "green"],
  approved: ["Approved", "dark"],
  rejected: ["Rejected", "grey"],
  scheduled: ["Scheduled", "blue"],
  published: ["Published", "green"],
  paused: ["Paused", "grey"],
  draft: ["Draft", "amber"],
  active: ["Active", "green"],
  suspended: ["Suspended", "red"],
  due: ["Due", "amber"],
  paid: ["Paid", "green"],
  not_due: ["Not due yet", "grey"],
  open: ["Open", "green"],
  held: ["Requested", "amber"],
  booked: ["Booked", "dark"],
  blocked: ["Unavailable", "grey"],
  refunded: ["Refunded", "green"],
  pending: ["Refund in progress", "amber"],
  manual_refund_required: ["Manual refund needed", "red"],
  failed: ["Refund failed", "red"],
}

const TONES = {
  green: "bg-primary/10 text-primary border-transparent",
  amber: "bg-amber-50 text-amber-800 border-transparent",
  blue: "bg-sky-50 text-sky-800 border-transparent",
  grey: "bg-muted text-muted-foreground border-transparent",
  dark: "bg-card text-foreground border-border",
  red: "bg-destructive/10 text-destructive border-transparent",
}

export function Badge({ children, tone = "grey", className }: { children: React.ReactNode; tone?: keyof typeof TONES; className?: string }) {
  return <span className={cn("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap", TONES[tone], className)}>{children}</span>
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const [text, tone] = STATUS[status] ?? [status, "grey"]
  return <Badge tone={tone}>{label ?? text}</Badge>
}

export function TierBadge({ tier }: { tier: string }) {
  const dot = tier === "Gold" ? "bg-amber-500" : tier === "Silver" ? "bg-slate-400" : "bg-orange-400"
  return (
    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-card text-foreground">
      <span className={cn("w-2 h-2 rounded-full", dot)} />
      {tier} member
    </span>
  )
}

// ---------------------------------------------------------------- feedback
export function Notice({ tone = "info", children, className }: { tone?: "info" | "ok" | "warn" | "error"; children: React.ReactNode; className?: string }) {
  const map = {
    info: ["bg-sky-50 border-sky-200 text-sky-900", Info],
    ok: ["bg-primary/5 border-primary/20 text-foreground", CheckCircle2],
    warn: ["bg-amber-50 border-amber-200 text-amber-900", AlertCircle],
    error: ["bg-destructive/10 border-destructive/20 text-destructive", AlertCircle],
  } as const
  const [cls, Icon] = map[tone]
  return (
    <div className={cn("p-3.5 rounded-xl border flex items-start gap-2.5 text-sm", cls, className)} role={tone === "error" ? "alert" : undefined}>
      <Icon className={cn("w-4 h-4 flex-shrink-0 mt-0.5", tone === "ok" && "text-primary")} />
      <div className="min-w-0 leading-relaxed">{children}</div>
    </div>
  )
}

export const ErrorNote = ({ children }: { children?: React.ReactNode }) => (children ? <Notice tone="error">{children}</Notice> : null)

/** A spinner, or the reason loading failed (pass the `error` from useApi so a failed request never spins forever). */
export function Loading({ label = "Loading…", error }: { label?: string; error?: string | null }) {
  if (error) return <Notice tone="error">{error}</Notice>
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
      <Loader2 className="w-4 h-4 animate-spin text-primary" />
      {label}
    </div>
  )
}

export function Empty({ icon: Icon = Info, title, children }: { icon?: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-10 h-10 rounded-xl bg-muted text-muted-foreground flex items-center justify-center mx-auto mb-3">
        <Icon className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      {children && <div className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">{children}</div>}
    </div>
  )
}

// ---------------------------------------------------------------- forms
export function Field({ label, hint, required, children, className, error }: { label: string; hint?: React.ReactNode; required?: boolean; children: React.ReactNode; className?: string; error?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-xs font-medium text-foreground mb-1.5">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground mt-1">{hint}</span>}
      {error && <span className="block text-xs text-destructive mt-1">{error}</span>}
    </label>
  )
}

const inputCls =
  "w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-50 disabled:cursor-not-allowed"

// Sensible default caps (the API enforces its own, stricter limits per field); a field can still pass its own maxLength.
const INPUT_MAX: Record<string, number> = { email: 160, tel: 20, url: 300, password: 128, number: 12 }
export const TextInput = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(function TextInput({ className, ...p }, ref) {
  const max = p.maxLength ?? (p.type === "date" || p.type === "time" ? undefined : (INPUT_MAX[p.type ?? "text"] ?? 400))
  return <input ref={ref} className={cn(inputCls, "h-10", className)} {...p} maxLength={max} />
})

export function TextArea({ className, rows = 4, ...p }: React.ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(inputCls, "py-2.5 resize-y min-h-20", className)} {...p} maxLength={p.maxLength ?? 4000} />
}

export function Select({ options, placeholder, className, ...p }: React.ComponentProps<"select"> & { options: (string | { value: string | number; label: string })[]; placeholder?: string }) {
  return (
    <select className={cn(inputCls, "h-10 pr-8", className)} {...p}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ),
      )}
    </select>
  )
}

export function Grid({ cols = 2, children, className }: { cols?: 2 | 3 | 4; children: React.ReactNode; className?: string }) {
  const c = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[cols]
  return <div className={cn("grid gap-4", c, className)}>{children}</div>
}

/** Small helper for controlled form state. */
export function useForm<T extends Record<string, any>>(initial: T) {
  const [v, setV] = React.useState<T>(initial)
  const set = <K extends keyof T>(k: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | T[K]) =>
    setV((s) => ({ ...s, [k]: e && typeof e === "object" && "target" in (e as object) ? (e as React.ChangeEvent<HTMLInputElement>).target.value : e }))
  return { v, setV, set }
}

// ---------------------------------------------------------------- tabs
export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: React.Dispatch<React.SetStateAction<T>> | ((v: T) => void); tabs: { value: string; label: string; count?: number }[] }) {
  return (
    <div className="flex gap-1 p-1 mb-5 rounded-xl bg-muted/60 border border-border/60 w-full sm:w-fit overflow-x-auto" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value as T)}
          className={cn(
            "px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
            value === t.value ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 text-xs text-primary font-semibold">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- table
export type Column<R> = { label: string; render: (r: R) => React.ReactNode; align?: "left" | "right" | "center"; className?: string }
export function Table<R extends { id?: number | string }>({ columns, rows, empty = "Nothing here yet.", onRowClick, rowHref }: { columns: Column<R>[]; rows: R[] | null | undefined; empty?: string; onRowClick?: (r: R) => void; rowHref?: (r: R) => string }) {
  if (!rows?.length) return <Empty title={empty} />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/70">
            {columns.map((c) => (
              <th key={c.label} className={cn("px-4 py-2.5 text-xs font-medium text-muted-foreground whitespace-nowrap", c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.id ?? i}
              onClick={onRowClick ? () => onRowClick(r) : rowHref ? () => (window.location.href = rowHref(r)) : undefined}
              className={cn("border-b border-border/50 last:border-0", (onRowClick || rowHref) && "cursor-pointer hover:bg-primary/5")}
            >
              {columns.map((c) => (
                <td key={c.label} className={cn("px-4 py-3 align-middle", c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "", c.className)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const Muted = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("text-xs text-muted-foreground", className)}>{children}</div>

// ---------------------------------------------------------------- dialog
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000] bg-foreground/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed z-[10001] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col bg-card rounded-2xl border border-border shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            wide ? "max-w-3xl" : "max-w-lg",
          )}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/70">
            <Dialog.Title className="text-base font-semibold text-foreground">{title}</Dialog.Title>
            <Dialog.Close className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Close">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{title}</Dialog.Description>
          <div className="px-5 py-4 overflow-y-auto space-y-4">{children}</div>
          {footer && <div className="px-5 py-3.5 border-t border-border/70 flex flex-wrap justify-end gap-2">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ---------------------------------------------------------------- detail list
export function KV({ rows }: { rows: [string, React.ReactNode][] }) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== "")
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-[minmax(120px,160px)_1fr] gap-x-4 gap-y-1.5 sm:gap-y-2.5 text-sm">
      {shown.map(([k, v]) => (
        <React.Fragment key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-medium text-foreground break-words whitespace-pre-line mb-2 sm:mb-0">{v}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

// ---------------------------------------------------------------- stars
export function Stars({ value = 0, onChange }: { value?: number; onChange?: (n: number) => void }) {
  return (
    <div className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={cn("text-xl leading-none", n <= value ? "text-amber-500" : "text-border", onChange && "hover:text-amber-400 transition-colors")}
        >
          ★
        </button>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- photos & map
export function Gallery({ photos, title }: { photos: string[]; title: string }) {
  const [open, setOpen] = React.useState<number | null>(null)
  if (!photos.length)
    return (
      <div className="h-32 sm:h-40 rounded-2xl bg-muted/60 border border-dashed border-border flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <ImagePlus className="w-5 h-5" /> No photos yet
      </div>
    )
  // Google Business style: one large photo, with up to two stacked beside it. Compact on every screen size.
  const shown = photos.slice(0, 3)
  const extra = photos.length - shown.length
  const cols = shown.length === 1 ? "grid-cols-1" : shown.length === 2 ? "grid-cols-2" : "grid-cols-[2fr_1fr]"
  const tile = "relative overflow-hidden bg-muted group min-h-0 outline-none focus-visible:ring-2 focus-visible:ring-primary"
  const img = "absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
  return (
    <>
      <div className={cn("relative grid grid-rows-1 gap-1.5 rounded-2xl overflow-hidden h-52 sm:h-64 lg:h-72", cols)}>
        <button type="button" className={tile} onClick={() => setOpen(0)} aria-label={`Open photo 1 of ${photos.length}`}>
          <img src={shown[0]} alt={`${title} photo 1`} className={img} />
        </button>
        {shown.length === 3 ? (
          <div className="grid grid-rows-2 gap-1.5 min-h-0 h-full">
            {shown.slice(1).map((p, i) => (
              <button key={p} type="button" className={tile} onClick={() => setOpen(i + 1)} aria-label={`Open photo ${i + 2} of ${photos.length}`}>
                <img src={p} alt={`${title} photo ${i + 2}`} className={img} />
              </button>
            ))}
          </div>
        ) : (
          shown.slice(1).map((p, i) => (
            <button key={p} type="button" className={tile} onClick={() => setOpen(i + 1)} aria-label={`Open photo ${i + 2} of ${photos.length}`}>
              <img src={p} alt={`${title} photo ${i + 2}`} className={img} />
            </button>
          ))
        )}
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-lg bg-card/95 text-xs font-semibold text-foreground shadow-sm hover:bg-card transition-colors"
          >
            {extra > 0 ? `Show all ${photos.length} photos` : "View photos"}
          </button>
        )}
      </div>
      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        title={`${title} · photo ${(open ?? 0) + 1} of ${photos.length}`}
        wide
        footer={
          photos.length > 1 && (
            <>
              <Btn variant="outline" icon={ChevronLeft} onClick={() => setOpen(((open ?? 0) - 1 + photos.length) % photos.length)}>
                Previous
              </Btn>
              <Btn variant="outline" onClick={() => setOpen(((open ?? 0) + 1) % photos.length)}>
                Next <ChevronRight className="w-4 h-4" />
              </Btn>
            </>
          )
        }
      >
        {open !== null && <img src={photos[open]} alt="" className="w-full max-h-[65vh] object-contain rounded-xl bg-muted" />}
      </Modal>
    </>
  )
}

export function MapEmbed({ lat, lng, address, height = 240 }: { lat?: number | null; lng?: number | null; address?: string | null; height?: number }) {
  const q = lat != null && lng != null ? `${lat},${lng}` : address
  if (!q) return null
  return (
    <div>
      <iframe
        title="Map"
        height={height}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full rounded-xl border border-border/70"
        src={`https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`}
      />
      <a className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer">
        <MapPin className="w-3.5 h-3.5" /> Open in Google Maps
      </a>
    </div>
  )
}
