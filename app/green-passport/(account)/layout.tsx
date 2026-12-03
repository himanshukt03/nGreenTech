import type { ReactNode } from "react"
import { privateMetadata } from "@/lib/gp/guard"

export const metadata = { ...privateMetadata, title: "Green Passport" }

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col bg-background">
      <main className="relative flex-1 min-h-[100svh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-32 lg:pb-28 bg-gradient-to-b from-primary/5 via-background to-background">
        {children}
      </main>
    </div>
  )
}
