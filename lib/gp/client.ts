"use client"
// Browser-side helpers for Green Passport: API calls, data hooks, formatters, image compression.
import { clearSessionHint } from "./session-hint"
import { useCallback, useEffect, useRef, useState } from "react"

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

export async function api<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData
  const res = await fetch(`/api/gp${path}`, {
    method,
    credentials: "same-origin",
    headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    cache: "no-store",
  })
  let data: any = null
  try {
    data = await res.json()
  } catch {}
  if (res.status === 401 && typeof window !== "undefined") clearSessionHint()
  if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/auth/") && !path.startsWith("/public/") && !path.startsWith("/onboarding/")) {
    window.location.href = `/green-passport/login?next=${encodeURIComponent(window.location.pathname)}`
  }
  if (res.status === 403 && data?.code === "password_change_required" && typeof window !== "undefined" && !window.location.pathname.endsWith("/change-password")) {
    window.location.href = "/green-passport/change-password?required=1"
  }
  if (!res.ok) throw new ApiError(data?.error || "Something went wrong. Please try again.", res.status)
  return data as T
}

export const get = <T = any>(p: string) => api<T>("GET", p)
export const post = <T = any>(p: string, b: unknown = {}) => api<T>("POST", p, b)
export const patch = <T = any>(p: string, b: unknown) => api<T>("PATCH", p, b)
export const put = <T = any>(p: string, b: unknown) => api<T>("PUT", p, b)
export const del = <T = any>(p: string) => api<T>("DELETE", p)

export function useApi<T = any>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: !!path })
  const seq = useRef(0)
  const load = useCallback(async () => {
    if (!path) return
    const n = ++seq.current
    setState((s) => ({ ...s, loading: true }))
    try {
      const data = await get<T>(path)
      if (n === seq.current) setState({ data, error: null, loading: false })
    } catch (e) {
      if (n === seq.current) setState({ data: null, error: (e as Error).message, loading: false })
    }
  }, [path])
  useEffect(() => {
    load()
  }, [load])
  return { ...state, reload: load, setData: (fn: (d: T | null) => T | null) => setState((s) => ({ ...s, data: fn(s.data) })) }
}

/**
 * Wraps an async handler so it cannot run twice at once: a second click (or Enter) while the first request is still going is ignored.
 * One lock per component, so related actions (Accept / Decline, Save / Cancel trip) also cannot overlap. Use for anything that spends
 * money or credits, records a payment, or changes a booking.
 */
export function useOnce() {
  const running = useRef(false)
  return useCallback(
    <A extends unknown[]>(fn: (...a: A) => Promise<unknown>) =>
      async (...a: A): Promise<void> => {
        if (running.current) return
        running.current = true
        try {
          await fn(...a)
        } finally {
          running.current = false
        }
      },
    [],
  )
}

// ---------------------------------------------------------------- formatters
export const inr = (n: number | null | undefined) => "₹" + Number(n ?? 0).toLocaleString("en-IN")
export const num = (n: number | null | undefined) => Number(n ?? 0).toLocaleString("en-IN")

export function fmtDate(v: string | Date | null | undefined) {
  if (!v) return "—"
  const d = typeof v === "string" && v.length === 10 ? new Date(v + "T00:00:00") : new Date(v)
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export function fmtDay(v: string | null | undefined) {
  if (!v) return "—"
  return new Date(v + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })
}

export const tripTypeLabel = (t: string) => (t === "high" ? "High-demand" : "Regular")

// ---------------------------------------------------------------- images
/** Resize to max 1600px and re-encode as JPEG so uploads stay small. */
export function compressImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read this image."))), "image/jpeg", quality)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Could not read this image. Please use a JPG, PNG or WebP photo."))
    }
    img.src = url
  })
}

export async function uploadPhoto(path: string, file: File): Promise<{ key: string; url: string }> {
  const blob = await compressImage(file)
  const fd = new FormData()
  fd.append("file", blob, "photo.jpg")
  return api("POST", path, fd)
}

/** Parse "lat, lng" or a Google Maps link into coordinates. */
export function parseLatLng(text: string): { lat: number; lng: number } | null {
  const t = String(text || "")
  const m =
    /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(t) ||
    /[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/.exec(t) ||
    /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/.exec(t)
  if (!m) return null
  const lat = Number(m[1])
  const lng = Number(m[2])
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { lat, lng }
}

export function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const cell = (v: unknown) => {
    let s = String(v ?? "")
    // Prevent spreadsheet formula injection (text only: real negative numbers stay numbers).
    if (typeof v === "string" && /^[=+\-@]/.test(s)) s = "'" + s
    return `"${s.replace(/"/g, '""')}"`
  }
  const blob = new Blob([[keys.join(","), ...rows.map((r) => keys.map((k) => cell(r[k])).join(","))].join("\n")], { type: "text/csv" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
