import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import type { SessionUser } from "./types"

/** Base URL of the standalone Green Passport API service (see /backend). */
export const GP_API_URL = (process.env.GP_API_URL || "http://localhost:4000").replace(/\/$/, "")

/** Server-side call to the API. Forwards the visitor's session cookie when `auth` is set. */
export async function serverApi<T>(path: string, opts: { auth?: boolean; revalidate?: number } = {}): Promise<T | null> {
  const headers: Record<string, string> = {}
  if (opts.auth) {
    const c = (await cookies()).toString()
    if (!c) return null
    headers.cookie = c
  }
  try {
    const res = await fetch(`${GP_API_URL}/api/gp${path}`, {
      headers,
      ...(opts.auth ? { cache: "no-store" as const } : { next: { revalidate: opts.revalidate ?? 300 } }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch (e) {
    console.error("[gp] API unreachable:", (e as Error).message)
    return null
  }
}

/** The signed-in user, or null. Memoised per request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const r = await serverApi<{ user: SessionUser | null }>("/auth/me", { auth: true })
  return r?.user ?? null
})
