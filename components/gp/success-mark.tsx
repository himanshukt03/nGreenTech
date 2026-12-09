// Quiet success animation shared by the Green Passport confirmation cards: a soft ring expands once, the circle pops in and the tick
// draws itself. Animations come from tailwind.config.js and are disabled for people who prefer reduced motion.
export function SuccessMark() {
  return (
    <div className="relative w-16 h-16 mx-auto mb-4">
      <span aria-hidden="true" className="motion-safe:animate-gp-ring absolute inset-0 rounded-full bg-primary/25 motion-reduce:hidden" />
      <div className="motion-safe:animate-gp-pop relative w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="26" className="motion-safe:animate-gp-draw" />
        </svg>
      </div>
    </div>
  )
}

/** Stagger helper for the lines under the mark. */
export const rise = (delay: number) => ({ animationDelay: `${delay}s` })
