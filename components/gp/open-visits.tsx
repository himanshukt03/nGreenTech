"use client"
import * as React from "react"
import { MapPin } from "lucide-react"
import { get, inr, tripTypeLabel } from "@/lib/gp/client"
import { Badge, Gallery, Modal, Notice } from "./ui"
import { ListingCard, ListingSections, type ListingSummary } from "./shared"

type PublicDetail = ListingSummary & {
  whatYouSee?: string[]
  experience?: string[]
  facilities?: string[]
  siteRules?: string[]
  duration?: string
  minGroup?: number
  maxGroup?: number
  photos?: string[]
  creditsNeeded?: number
}

/** Pop-up with everything a visitor can know about a visit. Opens at once with the card's own data, then fills in the rest from the API. */
function VisitDialog({ listing, onClose }: { listing: ListingSummary | null; onClose: () => void }) {
  const [detail, setDetail] = React.useState<PublicDetail | null>(null)
  const [loading, setLoading] = React.useState(false)
  const id = listing?.id

  React.useEffect(() => {
    if (id === undefined) return
    let alive = true
    setDetail(null)
    setLoading(true)
    get<PublicDetail>(`/public/listings/${id}`).then(
      (d) => alive && (setDetail(d), setLoading(false)),
      () => alive && setLoading(false),
    )
    return () => {
      alive = false
    }
  }, [id])

  const l: PublicDetail | null = listing ? { ...listing, ...(detail ?? {}) } : null
  const photos = l ? (l.photos?.length ? l.photos : l.cover ? [l.cover] : []) : []

  return (
    <Modal open={!!listing} onClose={onClose} title={l?.title ?? "Visit details"} wide>
      {l && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={l.tripType === "high" ? "dark" : "green"}>{tripTypeLabel(l.tripType)} host</Badge>
            <span className="text-sm text-muted-foreground">
              {l.categoryName} · {l.subcategory}
            </span>
            {l.closed && <Badge tone="amber">Closed for now</Badge>}
          </div>
          <Gallery photos={photos} title={l.title} />
          {detail && (l.pricePerStudent !== undefined || l.creditsNeeded !== undefined) && (
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-border/80 bg-muted/40 px-4 py-3 text-sm">
              {l.pricePerStudent !== undefined && (
                <span>
                  <b className="text-lg text-foreground">{inr(l.pricePerStudent)}</b> <span className="text-muted-foreground">per student</span>
                </span>
              )}
              <span className="inline-flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
                {l.creditsNeeded !== undefined && <span>{l.creditsNeeded} nGreen Credits per trip</span>}
              </span>
            </div>
          )}
          {detail ? (
            <ListingSections l={l} />
          ) : loading ? (
            <div className="space-y-3 animate-pulse" role="status" aria-label="Loading details">
              <div className="h-4 w-1/3 rounded bg-muted" />
              <div className="h-3 w-full rounded bg-muted" />
              <div className="h-3 w-5/6 rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{l.overview}</p>
              <div className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary" /> {l.area || "Bengaluru"}
              </div>
            </>
          )}
          <Notice>
            <b>The host&apos;s name and exact address are private.</b> A school sees them once its booking is confirmed and paid. <a href="#register" onClick={onClose} className="text-primary font-medium hover:underline">Register your school</a> to book this visit.
          </Notice>
        </>
      )}
    </Modal>
  )
}

/**
 * "Visits open now" on the public Green Passport page. It starts with the list the server rendered, then asks the API again so a host
 * that was just approved, paused or reopened in the admin panel shows up without waiting for the page cache. Published listings are
 * open; paused ones are shown as closed. While there is nothing to show yet, skeleton cards stand in.
 */
export function OpenVisits({ initial }: { initial: ListingSummary[] }) {
  const [items, setItems] = React.useState<ListingSummary[] | null>(initial.length ? initial : null)
  const [failed, setFailed] = React.useState(false)
  const [selected, setSelected] = React.useState<ListingSummary | null>(null)

  React.useEffect(() => {
    let alive = true
    get<{ listings: ListingSummary[] }>("/public/overview").then(
      (r) => alive && setItems(r.listings),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [])

  const open = items?.filter((l) => !l.closed).length ?? 0
  const closed = (items?.length ?? 0) - open

  return (
    <>
      <div className="mt-8 sm:mt-14 mb-4 sm:mb-6 flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight text-foreground">Visits open now</h3>
        {items && items.length > 0 && (
          <span className="text-sm text-muted-foreground tabular-nums">
            {open} open{closed > 0 ? ` · ${closed} closed` : ""}
          </span>
        )}
      </div>
      {items === null && !failed ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" role="status" aria-label="Loading visits">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-border/80 bg-card overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-muted" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-2/3 rounded bg-muted" />
                <div className="h-4 w-5/6 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : items && items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((l) => (
            <ListingCard key={l.id} l={l} onOpen={() => setSelected(l)} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
          Host institutions are joining now. Their visits will appear here as soon as they are published.
        </div>
      )}
      <VisitDialog listing={selected} onClose={() => setSelected(null)} />
    </>
  )
}
