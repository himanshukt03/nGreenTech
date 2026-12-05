// Green Passport visual moments: the ink stamp (signature), the passport spread (hero) and the weighment slip (credits).
// Pure server components, built in code. Figures come from the live programme settings.
import { cn } from "@/lib/utils"

const INK = "#047857" // emerald-700, the stamp ink
const PAPER = "#fbf8f1"

/** The signature: a round rubber-stamp impression with text along the rim. */
export function InkStamp({
  rim,
  title,
  meta,
  size = 132,
  rotate = 0,
  ink = INK,
  className,
}: {
  rim: string
  title: string
  meta: string
  size?: number
  rotate?: number
  ink?: string
  className?: string
}) {
  const id = `rim-${rim.replace(/[^a-z0-9]/gi, "").toLowerCase()}-${size}`
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 132 132"
      className={cn("mix-blend-multiply", className)}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <defs>
        <path id={id} d="M 66 66 m -47 0 a 47 47 0 1 1 94 0 a 47 47 0 1 1 -94 0" />
      </defs>
      <g fill="none" stroke={ink} opacity="0.86">
        <circle cx="66" cy="66" r="62" strokeWidth="3" />
        <circle cx="66" cy="66" r="56" strokeWidth="1.2" />
              </g>
      <text fill={ink} opacity="0.86" fontSize="10.5" fontWeight="600" letterSpacing="1.6" fontFamily="var(--font-sans), sans-serif">
        <textPath href={`#${id}`} startOffset="0">
          {`${rim.toUpperCase()} · ${rim.toUpperCase()} ·`}
        </textPath>
      </text>
      <text x="66" y="65" textAnchor="middle" fill={ink} opacity="0.9" fontSize="10.5" fontWeight="700" fontFamily="var(--font-sans), sans-serif">
        {title}
      </text>
      <text x="66" y="79" textAnchor="middle" fill={ink} opacity="0.8" fontSize="9" fontFamily="var(--font-mono), monospace">
        {meta}
      </text>
    </svg>
  )
}

/** Small ring used as the step marker in "How it works". */
export function StampMarker({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("relative inline-flex w-10 h-10 items-center justify-center rounded-full border-2 border-primary/70 text-primary", className)}>
      <span className="absolute inset-[3px] rounded-full border border-primary/40" />
      <span className="text-sm font-semibold tabular-nums">{n}</span>
    </span>
  )
}

/** Hero moment: an open passport. Left page explains how credits are earned and spent, right page shows visit stamps. */
export function PassportSpread({ thresholds, creditsPerKg, tiers }: { thresholds: { regular: number; high: number }; creditsPerKg: number; tiers: { silver: number; gold: number } }) {
  const fmt = (n: number) => n.toLocaleString("en-IN")
  const ledger: [string, string][] = [
    ["Every kg at pickup", `+${fmt(creditsPerKg)}`],
    ["Regular host visit", `−${fmt(thresholds.regular)}`],
    ["High-demand host visit", `−${fmt(thresholds.high)}`],
  ]
  return (
    <figure className="relative mx-auto w-full max-w-[560px] xl:max-w-[620px]" aria-label="A Green Passport: how nGreen Credits are earned and spent on the left page, visit stamps on the right page">
      {/* cover peeking out behind the pages */}
      <div className="absolute inset-x-0 sm:-inset-x-2 -bottom-2.5 top-1.5 rounded-[20px] bg-emerald-900 shadow-[0_24px_48px_-16px_rgba(6,78,59,0.35)]" />
      <div className="relative grid grid-cols-2 rounded-2xl overflow-hidden border border-black/5" style={{ background: PAPER }}>
        {/* fold */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/[0.06] to-transparent" />

        {/* holder page */}
        <div className="p-3.5 sm:p-6 border-r border-black/5">
          <div className="text-[11px] font-medium text-emerald-800">Green Passport</div>
          <div className="mt-3 sm:mt-5 text-[11px] text-stone-500">Holder</div>
          <div className="text-sm font-semibold text-stone-900 leading-snug">Your school</div>
          <div className="mt-1 h-px bg-stone-300/80" />

          <div className="mt-3 sm:mt-5 text-[11px] text-stone-500">nGreen Credits</div>
          <div className="mt-1.5 sm:mt-2 space-y-1 sm:space-y-1.5">
            {ledger.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-2 border-b border-dashed border-stone-300/80 pb-1 sm:pb-1.5">
                <span className="text-[11px] leading-tight text-stone-600">{k}</span>
                <span className={cn("text-[11px] font-mono tabular-nums", v.startsWith("+") ? "text-emerald-700" : "text-stone-500")}>{v}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 sm:mt-5 text-[11px] text-stone-500">Membership</div>
          <div className="mt-1 sm:mt-1.5 space-y-0.5 sm:space-y-1 text-[11px] text-stone-600">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              Silver from {fmt(tiers.silver)} credits
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Gold from {fmt(tiers.gold)} credits
            </div>
          </div>
        </div>

        {/* visits page */}
        <div className="relative p-3.5 sm:p-6 min-h-[215px] sm:min-h-[340px]">
          <div className="text-[11px] font-medium text-emerald-800">Visits</div>
          <InkStamp rim="Regular host" title="Factory visit" meta={`${fmt(thresholds.regular)} CREDITS`} size={124} rotate={-8} className="absolute left-2 top-7 sm:left-5 sm:top-9 w-[78px] h-[78px] sm:w-[124px] sm:h-[124px]" />
          <InkStamp rim="High-demand" title="Research lab" meta={`${fmt(thresholds.high)} CREDITS`} size={112} rotate={11} ink="#0f766e" className="absolute right-1.5 top-[84px] sm:right-4 sm:top-[132px] w-[72px] h-[72px] sm:w-[112px] sm:h-[112px]" />
          <div className="absolute left-4 bottom-3.5 sm:left-6 sm:bottom-6 w-[60px] h-[60px] sm:w-[104px] sm:h-[104px] rounded-full border-2 border-dashed border-stone-300 flex items-center justify-center text-center">
            <span className="text-[9px] sm:text-[10px] text-stone-400 leading-tight">
              Your next
              <br />
              visit
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}

/** Credits moment: what nGreenTech records at the school at every monthly pickup. */
export function WeighmentSlip({ categories, creditsPerKg }: { categories: readonly { name: string }[]; creditsPerKg: number }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="rounded-2xl border border-black/5 px-6 pt-6 pb-5 shadow-[0_8px_24px_rgba(0,0,0,0.06)]" style={{ background: PAPER }}>
        <div className="pr-16">
          <div className="text-sm font-semibold text-stone-900">Weighment slip</div>
          <div className="text-xs text-stone-500 mt-0.5">Recorded at your school at every monthly pickup</div>
        </div>
        <div className="mt-5 border-t border-dashed border-stone-300" />
        <dl className="mt-3 space-y-2">
          {categories.map((c) => (
            <div key={c.name} className="flex items-baseline gap-3 text-sm">
              <dt className="text-stone-600 truncate">{c.name}</dt>
              <span className="flex-1 min-w-4 border-b border-dotted border-stone-300" aria-hidden="true" />
              <dd className="font-mono text-stone-400 whitespace-nowrap">kg</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 border-t border-dashed border-stone-300" />
        <div className="mt-3 flex items-baseline justify-between text-sm">
          <span className="font-medium text-stone-900">Total weight</span>
          <span className="font-mono text-stone-400">kg</span>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
          <span className="text-sm text-emerald-900">nGreen Credits added</span>
          <span className="text-sm font-semibold tabular-nums text-emerald-700">{creditsPerKg} per kg</span>
        </div>
      </div>
      <InkStamp rim="Collected" title="nGreen" meta="MONTHLY" size={96} rotate={-14} className="absolute right-0 sm:-right-4 -top-6 w-[88px] h-[88px] sm:w-[96px] sm:h-[96px]" />
    </div>
  )
}
