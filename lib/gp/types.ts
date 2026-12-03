import type { OrgType, Role } from "./config"

/** The signed-in user as returned by the Green Passport API (`GET /auth/me`). */
export type SessionUser = {
  id: number
  name: string
  email: string
  phone: string
  role: Role
  orgId: number
  orgType: OrgType
  orgName: string
}
