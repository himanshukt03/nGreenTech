import { Suspense } from "react"
import { redirect } from "next/navigation"
import { LoginForm } from "@/components/gp/auth-forms"
import { currentUser } from "@/lib/gp/server-api"

export const metadata = { title: "Sign in | Green Passport" }
export const dynamic = "force-dynamic"

export default async function LoginPage() {
  const user = await currentUser()
  if (user?.mustChangePassword) redirect("/green-passport/change-password?required=1")
  if (user) redirect(`/green-passport/${user.orgType}`)
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
