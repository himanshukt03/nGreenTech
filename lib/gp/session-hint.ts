"use client"
// The session itself lives in an httpOnly cookie that scripts cannot read. This small, non-sensitive cookie only tells the public
// site header that someone may be signed in, so it asks the API who it is (and stays silent for ordinary visitors).
const NAME = "gp_in"
const DAYS = 3 // matches the API's session length

const ANON = "gp_anon" // per-tab note that /auth/me already said "not signed in", so visitors are not asked on every page

/** Remembers "someone is signed in" (and their initials, so the header can show the profile circle instantly). Not sensitive, not trusted. */
export const setSessionHint = (initials = "") => {
  try { sessionStorage.removeItem(ANON) } catch {}
  const value = /^[A-Z]{1,2}$/.test(initials) ? initials : "1"
  document.cookie = `${NAME}=${value}; path=/; max-age=${DAYS * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`
}
export const clearSessionHint = () => {
  document.cookie = `${NAME}=; path=/; max-age=0; samesite=lax`
}
export const hasSessionHint = () => typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith(`${NAME}=`))
export const markAnonymous = () => {
  try { sessionStorage.setItem(ANON, "1") } catch {}
}
export const shouldCheckSession = () => {
  if (hasSessionHint()) return true
  try { return !sessionStorage.getItem(ANON) } catch { return true }
}
/** The remembered initials, or "" when only the plain marker (or nothing) is stored. */
export const hintInitials = () => {
  if (typeof document === "undefined") return ""
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${NAME}=`))
  const v = hit ? hit.slice(NAME.length + 1) : ""
  return /^[A-Z]{1,2}$/.test(v) ? v : ""
}
