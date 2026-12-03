import { SetPasswordForm } from "@/components/gp/auth-forms"

export const metadata = { title: "Set your password | Green Passport" }

export default async function SetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <SetPasswordForm token={token} />
}
