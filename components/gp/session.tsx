"use client"
import * as React from "react"
import type { SessionUser } from "@/lib/gp/types"

const Ctx = React.createContext<SessionUser | null>(null)

export function GpSessionProvider({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return <Ctx.Provider value={user}>{children}</Ctx.Provider>
}

export function useGpUser(): SessionUser {
  const u = React.useContext(Ctx)
  if (!u) throw new Error("useGpUser must be used inside a Green Passport dashboard")
  return u
}
