// Green Passport — programme configuration shared by server and client.

export const EWASTE_CATEGORIES = [
  { key: "mobile_phones", name: "Mobile phones" },
  { key: "laptops_tablets", name: "Laptops and tablets" },
  { key: "circuit_boards", name: "Circuit boards and components" },
  { key: "wires_cables", name: "Wires and cables" },
  { key: "peripherals_displays", name: "Computer peripherals and displays" },
  { key: "computers_office", name: "Computers, office equipment and accessories" },
  { key: "small_appliances", name: "Small household appliances" },
] as const

export const HOST_CATEGORIES = [
  { key: "manufacturing", name: "Manufacturing and factories", subs: ["Automobile and components", "Electronics and electrical", "Machinery and tools", "Textiles and garments", "Packaging"] },
  { key: "it", name: "IT companies and startups", subs: ["IT services campuses", "Software and product companies", "Startup incubators", "Robotics, drone and maker labs"] },
  { key: "research", name: "Research institutes and labs", subs: ["Physics and astronomy", "Life sciences", "Materials and engineering", "Environment and climate"] },
  { key: "recycling", name: "Recycling and waste management", subs: ["E-waste recycling", "Plastic and paper recycling", "Composting and biogas", "Dry-waste collection centres"] },
  { key: "food", name: "Food and beverage processing", subs: ["Dairy", "Bakery and confectionery", "Beverages and bottling", "Packaged foods"] },
  { key: "universities", name: "Universities and colleges", subs: ["Engineering college labs", "Science departments", "Design and architecture schools"] },
  { key: "agriculture", name: "Agriculture and farms", subs: ["Agricultural universities", "Hydroponic and vertical farms", "Organic and dairy farms", "Nurseries and horticulture"] },
  { key: "energy", name: "Energy and utilities", subs: ["Solar and renewable energy", "Water treatment", "Sewage treatment", "Power distribution"] },
  { key: "infrastructure", name: "Public infrastructure and services", subs: ["Metro and railways", "Airport", "Fire and emergency services", "Postal and logistics"] },
  { key: "healthcare", name: "Healthcare, pharma and biotech", subs: ["Pharma manufacturing", "Diagnostic labs", "Medical devices"] },
  { key: "aerospace", name: "Aerospace, defence and space", subs: ["Aircraft and aerospace", "Defence electronics", "Space technology"] },
  { key: "media", name: "Media and creative industries", subs: ["Newspaper printing", "Radio and TV", "Animation and gaming studios"] },
] as const

export type OrgType = "reverta" | "school" | "host"
export type Role = "super_admin" | "admin" | "finance" | "operations"
export type TripType = "regular" | "high"

export const TRIP_TYPES: TripType[] = ["regular", "high"]

export type Settings = {
  creditsPerKg: number
  thresholds: { regular: number; high: number }
  tiers: { silver: number; gold: number }
  minStudents: number
  priceMultiplier: number
  requestExpiryDays: number
  paymentWindowDays: number
}

export const DEFAULT_SETTINGS: Settings = {
  creditsPerKg: 1,
  thresholds: { regular: 100, high: 200 },
  tiers: { silver: 1000, gold: 3000 },
  minStudents: 40,
  priceMultiplier: 2, // listed price to schools = host price × multiplier (internal only)
  requestExpiryDays: 5, // host must answer a request within N days
  paymentWindowDays: 5, // school must pay within N days of acceptance
}

export const ROLES: Record<OrgType, Role[]> = {
  reverta: ["super_admin", "admin", "operations", "finance"],
  school: ["super_admin", "admin", "finance"],
  host: ["super_admin", "admin", "finance"],
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  finance: "Finance",
  operations: "Operations",
}

export const ROLE_DESCRIPTIONS: Record<OrgType, Partial<Record<Role, string>>> = {
  reverta: {
    super_admin: "Full access, including users, roles and programme settings.",
    admin: "Registrations, schools, hosts, pickups and trips.",
    operations: "Schedules pickups and records weighment at schools.",
    finance: "Payments, host payouts, refunds and reports.",
  },
  school: {
    super_admin: "Full access. Adds users and assigns roles.",
    admin: "Requests trips and manages day-to-day activity.",
    finance: "Pays for trips; sees payments and receipts.",
  },
  host: {
    super_admin: "Full access. Adds users and assigns roles.",
    admin: "Manages the listing, availability and visits.",
    finance: "Sees payments and statements.",
  },
}

// Which roles may perform which action, per organisation type.
export const PERMS = {
  reverta: {
    users: ["super_admin"],
    settings: ["super_admin"],
    registrations: ["super_admin", "admin"],
    orgs: ["super_admin", "admin"],
    listings: ["super_admin", "admin"],
    pickups: ["super_admin", "admin", "operations"],
    bookings: ["super_admin", "admin"],
    credits: ["super_admin", "admin"],
    finance: ["super_admin", "finance"],
    view: ["super_admin", "admin", "operations", "finance"],
  },
  school: {
    users: ["super_admin"],
    request: ["super_admin", "admin"],
    pay: ["super_admin", "finance"],
    profile: ["super_admin", "admin"],
    view: ["super_admin", "admin", "finance"],
  },
  host: {
    users: ["super_admin"],
    listing: ["super_admin", "admin"],
    visits: ["super_admin", "admin"],
    view: ["super_admin", "admin", "finance"],
  },
} as const satisfies Record<OrgType, Record<string, readonly Role[]>>

export type Perm<T extends OrgType> = keyof (typeof PERMS)[T]

export function can(user: { orgType: OrgType; role: Role } | null | undefined, perm: string): boolean {
  if (!user) return false
  const map = PERMS[user.orgType] as Record<string, readonly Role[]>
  return !!map[perm]?.includes(user.role)
}

export const categoryName = (key: string) => HOST_CATEGORIES.find((c) => c.key === key)?.name ?? key
export const isHostCategory = (key: string) => HOST_CATEGORIES.some((c) => c.key === key)
export const isSubcategory = (cat: string, sub: string) =>
  (HOST_CATEGORIES.find((c) => c.key === cat)?.subs as readonly string[] | undefined)?.includes(sub) ?? false

export const MAX_PHOTOS = 10
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024
export const MAX_PICKUP_KG = 5000
