import { redirect } from "next/navigation"
import { ChangePasswordForm } from "@/components/gp/auth-forms"
import { currentUser } from "@/lib/gp/server-api"

export const metadata = { title: "Change password | Green Passport" }
export const dynamic = "force-dynamic"

export default async function ChangePasswordPage({ searchParams }: { searchParams: Promise<{ required?: string }> }) {
  const user = await currentUser()
  if (!user) redirect("/green-passport/login")
  const sp = await searchParams
  // Signed in with an admin-issued temporary password: this is the only page that works until it is replaced.
  const required = Boolean(user.mustChangePassword) || sp.required === "1"
  return <ChangePasswordForm required={required} orgType={required ? user.orgType : undefined} />
}
