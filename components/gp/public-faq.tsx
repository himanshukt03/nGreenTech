"use client"
import * as React from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

type QA = [string, string]

export function GpFaq({ schools, hosts }: { schools: QA[]; hosts: QA[] }) {
  const [tab, setTab] = React.useState<"schools" | "hosts">("schools")
  const [open, setOpen] = React.useState<number | null>(0)
  const items = tab === "schools" ? schools : hosts
  return (
    <div>
      <div className="inline-flex gap-1 p-1 mb-6 rounded-xl bg-card border border-border/80" role="tablist">
        {(
          [
            ["schools", "For schools"],
            ["hosts", "For host institutions"],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            role="tab"
            aria-selected={tab === v}
            onClick={() => {
              setTab(v)
              setOpen(0)
            }}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              tab === v ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="border-t border-border/80">
        {items.map(([q, a], i) => {
          const isOpen = open === i
          return (
            <div key={q} className="border-b border-border/80">
              <button className="w-full flex items-center justify-between gap-6 py-4 text-left group" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                <span className={cn("text-base font-medium transition-colors", isOpen ? "text-foreground" : "text-foreground/80 group-hover:text-foreground")}>{q}</span>
                <Plus className={cn("w-4 h-4 flex-shrink-0 text-muted-foreground transition-transform duration-200", isOpen && "rotate-45 text-primary")} strokeWidth={1.75} />
              </button>
              {isOpen && <p className="pb-5 -mt-1 pr-10 text-sm text-muted-foreground leading-relaxed">{a}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
