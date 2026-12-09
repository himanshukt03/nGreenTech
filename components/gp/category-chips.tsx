"use client"
import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const PHONE_LIMIT = 4

/** Host categories. Phones show the first few with a toggle; larger screens show them all. */
export function CategoryChips({ items }: { items: { key: string; name: string; title: string; live: number }[] }) {
  const [open, setOpen] = React.useState(false)
  const hidden = items.length - PHONE_LIMIT
  return (
    <div className="mt-6 sm:mt-10">
      <ul id="host-categories" className="flex flex-wrap gap-2 sm:gap-2.5">
        {items.map((c, i) => (
          <li
            key={c.key}
            title={c.title}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/15 bg-primary/5 text-[13px] sm:text-sm font-medium text-foreground",
              !open && i >= PHONE_LIMIT && "max-sm:hidden",
            )}
          >
            {c.name}
            {c.live > 0 && <span className="text-xs font-semibold text-primary tabular-nums">{c.live}</span>}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="host-categories"
          className="mt-2 flex items-center gap-1 py-2 text-sm font-semibold text-primary sm:hidden"
        >
          {open ? "See less" : `See ${hidden} more`}
          <ChevronDown className={cn("w-4 h-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
