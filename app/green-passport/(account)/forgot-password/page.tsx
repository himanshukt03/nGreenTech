import { Suspense } from "react"
import { redirect } from "next/navigation"
import { ForgotPasswordForm } from "@/components/gp/auth-forms"
import { currentUser } from "@/lib/gp/server-api"

export const metadata = { title: "Forgot password | Green Passport" }
export const dynamic = "force-dynamic"

export default async function ForgotPasswordPage() {
  const user = await currentUser()
  if (user) redirect(`/green-passport/${user.orgType}`)
  return (
    <Suspense>
      <ForgotPasswordForm />
    </Suspense>
  )
}
