"use client";
import { LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clearSessionHint, hasSessionHint, hintInitials, markAnonymous, setSessionHint, shouldCheckSession } from "@/lib/gp/session-hint";

type Me = { name: string; email: string; orgType: "school" | "host" | "reverta"; orgName: string };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "U";

// One in-flight lookup shared by every instance of the menu (desktop, mobile top card, mobile sign-in link). Results are never kept,
// so signing in or out is picked up the next time the header appears or the page changes.
let lookup: Promise<Me | null> | null = null;
const whoAmI = () => {
  if (!lookup) {
    lookup = fetch("/api/gp/auth/me", { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(7000) })
      .then(async (r) => {
        if (r.ok) {
          const user = (await r.json()).user as Me;
          setSessionHint(initials(user.name));
          return user;
        }
        if (r.status === 401) {
          clearSessionHint();
          markAnonymous();
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        lookup = null;
      });
  }
  return lookup;
};

/**
 * Header slot for Green Passport sign-in: shows "Sign in" for visitors and a profile button (initials, name, menu) once signed in.
 * `variant="mobile"` renders full-width rows for the mobile menu.
 */
const AccountMenu = ({ variant = "desktop" }: { variant?: "desktop" | "mobile" | "mobile-top" }) => {
  const [me, setMe] = useState<Me | null>(null);
  // True only while we are waiting to hear back AND the visitor probably is signed in (the hint cookie exists). Everyone else sees
  // "Sign in" straight away, with no wait for the server.
  const [pending, setPending] = useState(false);
  const [hinted, setHinted] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Re-check on every page change, so coming back from the dashboard shows the profile straight away without a reload.
  useEffect(() => {
    if (!shouldCheckSession()) {
      setMe(null);
      setPending(false);
      return;
    }
    setPending(hasSessionHint());
    setHinted(hintInitials());
    let live = true;
    whoAmI().then((u) => {
      if (live) {
        setMe(u);
        setPending(false);
      }
    });
    return () => {
      live = false;
    };
  }, [pathname]);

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
    window.location.href = "/";
  };

  const mobile = variant !== "desktop";
  if (variant === "mobile-top" && !me) return null;
  if (variant === "mobile" && me) return null;

  if (!me) {
    // A signed-in visitor: keep a quiet circle in the slot until the profile arrives, rather than flashing "Sign in".
    if (pending && !mobile) return (
        <span
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-primary/15 lg:flex"
          aria-hidden="true"
        >
          {hinted}
        </span>
      );
    return (
      <Link
        href="/green-passport/login"
        className={
          mobile
            ? "flex h-10 items-center justify-center rounded-full border border-primary text-sm font-semibold text-primary transition hover:bg-primary/5"
            : "hidden whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-dark/80 transition-colors hover:bg-primary/5 hover:text-primary lg:block xl:px-4"
        }
      >
        Sign in
      </Link>
    );
  }

  const dash = `/green-passport/${me.orgType}`;

  if (mobile) {
    return (
      <div className="rounded-2xl bg-primary/[0.07] p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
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
    <div ref={box} className="relative hidden lg:block">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${me.name}`}
        title={me.name}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary outline-none ring-1 ring-primary/15 transition hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        {initials(me.name)}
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
