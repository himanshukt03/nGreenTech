import type { ReactNode } from "react"
import { DashboardShell } from "@/components/gp/shell"
import { privateMetadata, requireOrg } from "@/lib/gp/guard"

export const metadata = { ...privateMetadata, title: "Green Passport" }
export const dynamic = "force-dynamic"

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireOrg("reverta")
  return <DashboardShell user={user}>{children}</DashboardShell>
}
