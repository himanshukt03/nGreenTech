import "server-only"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { currentUser } from "./server-api"
import type { OrgType } from "./config"

export const privateMetadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

/** Server-side guard for dashboard layouts. Redirects to sign-in or to the user's own dashboard. */
export async function requireOrg(type: OrgType) {
  const user = await currentUser()
  if (!user) redirect(`/green-passport/login?next=/green-passport/${type}`)
  if (user.mustChangePassword) redirect("/green-passport/change-password?required=1")
  if (user.orgType !== type) redirect(`/green-passport/${user.orgType}`)
  return user
}
