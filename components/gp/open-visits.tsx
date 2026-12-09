"use client"
import * as React from "react"
import { get } from "@/lib/gp/client"
import { ListingCard, type ListingSummary } from "./shared"

/**
 * "Visits open now" on the public Green Passport page. It starts with the list the server rendered, then asks the API again so a host
 * that was just approved, paused or reopened in the admin panel shows up without waiting for the page cache. Published listings are
 * open; paused ones are shown as closed. While there is nothing to show yet, skeleton cards stand in.
 */
export function OpenVisits({ initial }: { initial: ListingSummary[] }) {
  const [items, setItems] = React.useState<ListingSummary[] | null>(initial.length ? initial : null)
  const [failed, setFailed] = React.useState(false)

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
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
          Host institutions are joining now. Their visits will appear here as soon as they are published.
        </div>
      )}
    </>
  )
}
