import { OnboardingForm } from "@/components/gp/onboarding"

export const metadata = { title: "Detailed form | Green Passport" }

export default async function OnboardingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <OnboardingForm token={token} />
}
