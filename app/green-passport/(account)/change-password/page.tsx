import { redirect } from "next/navigation"
import { ChangePasswordForm } from "@/components/gp/auth-forms"
import { currentUser } from "@/lib/gp/server-api"

export const metadata = { title: "Change password | Green Passport" }
export const dynamic = "force-dynamic"

export default async function ChangePasswordPage() {
  if (!(await currentUser())) redirect("/green-passport/login")
  return <ChangePasswordForm />
}
