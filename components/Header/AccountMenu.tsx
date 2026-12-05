"use client";
import { ChevronDown, KeyRound, LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clearSessionHint, markAnonymous, setSessionHint, shouldCheckSession } from "@/lib/gp/session-hint";

type Me = { name: string; email: string; orgType: "school" | "host" | "reverta"; orgName: string };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "U";

// One lookup shared by every instance of the menu (desktop, mobile top card, mobile sign-in link).
let lookup: Promise<Me | null> | null = null;
const whoAmI = () => {
  if (!lookup) {
    lookup = fetch("/api/gp/auth/me", { credentials: "same-origin", cache: "no-store" })
      .then(async (r) => {
        if (r.ok) {
          setSessionHint();
          return (await r.json()).user as Me;
        }
        if (r.status === 401) {
          clearSessionHint();
          markAnonymous();
        }
        return null;
      })
      .catch(() => null);
  }
  return lookup;
};

/**
 * Header slot for Green Passport sign-in: shows "Sign in" for visitors and a profile button (initials, name, menu) once signed in.
 * `variant="mobile"` renders full-width rows for the mobile menu.
 */
const AccountMenu = ({ variant = "desktop" }: { variant?: "desktop" | "mobile" | "mobile-top" }) => {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shouldCheckSession()) {
      setReady(true);
      return;
    }
    let live = true;
    whoAmI().then((u) => {
      if (live) {
        setMe(u);
        setReady(true);
      }
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const signOut = async () => {
    await fetch("/api/gp/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    clearSessionHint();
    lookup = null;
    window.location.href = "/";
  };

  const mobile = variant !== "desktop";
  if (variant === "mobile-top" && !me) return null;
  if (variant === "mobile" && me) return null;

  if (!me) {
    // Reserve the space while checking so the header does not jump.
    if (!ready && !mobile) return <span className="hidden h-9 w-20 xl:block" aria-hidden="true" />;
    return (
      <Link
        href="/green-passport/login"
        className={
          mobile
            ? "flex h-10 items-center justify-center rounded-full border border-primary text-sm font-semibold text-primary transition hover:bg-primary/5"
            : "hidden whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-dark/80 transition-colors hover:bg-primary/5 hover:text-primary xl:block"
        }
      >
        Sign in
      </Link>
    );
  }

  const dash = `/green-passport/${me.orgType}`;
  const first = me.name.split(" ")[0];

  if (mobile) {
    return (
      <div className="rounded-2xl bg-primary/[0.07] p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
            {initials(me.name)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold leading-tight text-dark">{me.name}</div>
            <div className="truncate text-xs text-body-color">{me.email}</div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={dash}
            className="flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary text-[13px] font-semibold text-white"
          >
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" /> Dashboard
          </Link>
          <button
            onClick={signOut}
            className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-primary/25 bg-white text-[13px] font-semibold text-dark"
          >
            <LogOut className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={box} className="relative hidden xl:block">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-sm font-medium text-dark/80 transition-colors hover:bg-primary/5"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
          {initials(me.name)}
        </span>
        <span className="max-w-[110px] truncate">{first}</span>
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-2xl border border-stroke bg-white shadow-xl">
          <div className="border-b border-stroke px-4 py-3">
            <div className="truncate text-sm font-semibold text-dark">{me.name}</div>
            <div className="truncate text-xs text-body-color">{me.email}</div>
          </div>
          <div className="p-1.5 text-sm">
            <Link role="menuitem" href={dash} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-dark hover:bg-primary/5">
              <LayoutDashboard className="h-4 w-4 text-primary" aria-hidden="true" /> Dashboard
            </Link>
            <Link
              role="menuitem"
              href="/green-passport/change-password"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-dark hover:bg-primary/5"
            >
              <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" /> Change password
            </Link>
            <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-dark hover:bg-primary/5">
              <LogOut className="h-4 w-4 text-primary" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
