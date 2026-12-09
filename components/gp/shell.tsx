"use client"
import * as React from "react"
import { clearSessionHint } from "@/lib/gp/session-hint"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as Popover from "@radix-ui/react-popover"
import * as Dialog from "@radix-ui/react-dialog"
import {
  Bell,
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardList,
  Coins,
  Compass,
  Home,
  ImageIcon,
  IndianRupee,
  Inbox,
  KeyRound,
  LogOut,
  Map,
  Menu,
  Settings,
  Truck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { can, ROLE_LABELS, type OrgType } from "@/lib/gp/config"
import { fmtDate, post, useApi } from "@/lib/gp/client"
import type { SessionUser } from "@/lib/gp/types"
import { GpSessionProvider } from "./session"

type NavItem = { href: string; label: string; icon: LucideIcon; perm?: string }

const NAV: Record<OrgType, NavItem[]> = {
  school: [
    { href: "/green-passport/school", label: "Overview", icon: Home },
    { href: "/green-passport/school/explore", label: "Explore trips", icon: Compass },
    { href: "/green-passport/school/trips", label: "My trips", icon: Map },
    { href: "/green-passport/school/pickups", label: "Pickups", icon: Truck },
    { href: "/green-passport/school/credits", label: "nGreen Credits", icon: Coins },
    { href: "/green-passport/school/profile", label: "School profile", icon: Building2 },
    { href: "/green-passport/school/users", label: "Users and roles", icon: Users },
  ],
  host: [
    { href: "/green-passport/host", label: "Overview", icon: Home },
    { href: "/green-passport/host/requests", label: "Visit requests", icon: Inbox },
    { href: "/green-passport/host/visits", label: "Visits", icon: CalendarDays },
    { href: "/green-passport/host/availability", label: "Availability", icon: CalendarDays },
    { href: "/green-passport/host/listing", label: "My listing", icon: ImageIcon },
    { href: "/green-passport/host/payouts", label: "Payments", icon: IndianRupee },
    { href: "/green-passport/host/users", label: "Users and roles", icon: Users },
  ],
  reverta: [
    { href: "/green-passport/reverta", label: "Overview", icon: BarChart3 },
    { href: "/green-passport/reverta/registrations", label: "Registrations", icon: ClipboardList, perm: "registrations" },
    { href: "/green-passport/reverta/schools", label: "Schools", icon: Building2 },
    { href: "/green-passport/reverta/hosts", label: "Hosts and listings", icon: Compass },
    { href: "/green-passport/reverta/pickups", label: "Pickups and weighment", icon: Truck },
    { href: "/green-passport/reverta/bookings", label: "Trips and bookings", icon: Map },
    { href: "/green-passport/reverta/finance", label: "Finance", icon: IndianRupee, perm: "finance" },
    { href: "/green-passport/reverta/settings", label: "Settings", icon: Settings },
    { href: "/green-passport/reverta/users", label: "Users and roles", icon: Users },
  ],
}

const AREA: Record<OrgType, string> = { school: "School dashboard", host: "Host dashboard", reverta: "Admin dashboard" }

function Notifications() {
  const router = useRouter()
  const { data, reload } = useApi<{ id: number; message: string; link: string | null; read: boolean; createdAt: string }[]>("/notifications")
  const unread = (data ?? []).filter((n) => !n.read).length
  return (
    <Popover.Root
      onOpenChange={async (o) => {
        if (o && unread) {
          await post("/notifications/read").catch(() => {})
          setTimeout(reload, 600)
        }
      }}
    >
      <Popover.Trigger className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted" aria-label="Notifications">
        <Bell className="w-5 h-5" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary ring-2 ring-card" />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} className="z-50 w-[min(360px,calc(100vw-2rem))] max-h-[420px] overflow-y-auto bg-card rounded-2xl border border-border shadow-lg">
          <div className="px-4 py-3 border-b border-border/70 text-sm font-semibold">Notifications</div>
          {!data?.length && <div className="px-4 py-8 text-center text-sm text-muted-foreground">No notifications yet</div>}
          {data?.map((n) => (
            <Popover.Close asChild key={n.id}>
              <button
                className={cn("block w-full text-left px-4 py-3 border-b border-border/50 last:border-0 text-sm hover:bg-primary/5", !n.read && "bg-primary/5 font-medium")}
                onClick={() => n.link && router.push(`/green-passport${n.link}`)}
              >
                {n.message}
                <div className="text-xs text-muted-foreground mt-0.5 font-normal">{fmtDate(n.createdAt)}</div>
              </button>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function SideNav({ user, onNavigate }: { user: SessionUser; onNavigate?: () => void }) {
  const path = usePathname()
  const items = NAV[user.orgType].filter((i) => !i.perm || can(user, i.perm))
  const root = `/green-passport/${user.orgType}`
  return (
    <nav className="flex flex-col h-full">
      <Link href="/" className="flex items-center px-2 pt-1 pb-4" onClick={onNavigate}>
        <img src="/images/logo/Ngreen-logo.png" alt="nGreenTech" className="h-10 w-auto object-contain" />
      </Link>
      {user.orgType === "reverta" ? (
        <div className="mx-3 mb-3 border-b border-border/70" />
      ) : (
        <div className="px-3 pb-4 mb-3 border-b border-border/70">
          <div className="text-xs font-medium text-primary">Green Passport</div>
          <div className="text-sm font-semibold text-foreground mt-1 leading-snug">{user.orgName}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{AREA[user.orgType]}</div>
        </div>
      )}
      <div className="space-y-0.5">
        {items.map((i) => {
          const active = i.href === root ? path === root : path === i.href || path.startsWith(i.href + "/")
          return (
            <Link
              key={i.href}
              href={i.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm font-medium transition-colors",
                active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
            >
              <i.icon className="w-4 h-4" strokeWidth={1.75} />
              {i.label}
            </Link>
          )
        })}
      </div>
      <div className="mt-auto pt-6 space-y-3">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Home className="w-4 h-4" strokeWidth={1.75} />
          Back to website
        </Link>
        <div className="px-3 text-xs text-muted-foreground">
        Need help? <a className="text-primary font-medium" href="mailto:info@ngreentech.org">info@ngreentech.org</a>
        </div>
      </div>
    </nav>
  )
}

export function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const initials = user.name
    .replace(/[^A-Za-z\s]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
  const logout = async () => {
    await post("/auth/logout").catch(() => {})
    clearSessionHint()
    router.replace("/green-passport/login")
    router.refresh()
  }
  return (
    <GpSessionProvider user={user}>
      <div className="min-h-screen bg-muted/30 lg:grid lg:grid-cols-[248px_1fr]">
        <aside className="hidden lg:block sticky top-0 h-screen overflow-y-auto bg-card border-r border-border/80 px-3 py-4 print:hidden">
          <SideNav user={user} />
        </aside>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 lg:hidden" />
            <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 bg-card p-4 overflow-y-auto lg:hidden">
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <Dialog.Close className="absolute top-3 right-3 p-2 rounded-lg hover:bg-muted" aria-label="Close menu">
                <X className="w-4 h-4" />
              </Dialog.Close>
              <SideNav user={user} onNavigate={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        <div className="min-w-0 flex flex-col">
          <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border/80 h-16 px-4 sm:px-6 flex items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2 min-w-0">
              <button className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-muted" onClick={() => setOpen(true)} aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium text-muted-foreground truncate">{AREA[user.orgType]}</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Notifications />
              <div className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-border/80">
                <span className="w-8 h-8 rounded-full bg-muted text-foreground text-xs font-semibold flex items-center justify-center">{initials}</span>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-foreground">{user.name}</div>
                  <div className="text-[11px] text-muted-foreground">{ROLE_LABELS[user.role]}</div>
                </div>
              </div>
              <Link href="/green-passport/change-password" className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted" title="Change password" aria-label="Change password">
                <KeyRound className="w-5 h-5" />
              </Link>
              <button onClick={logout} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted" title="Sign out" aria-label="Sign out">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </header>
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8  w-full">{children}</main>
        </div>
      </div>
    </GpSessionProvider>
  )
}
