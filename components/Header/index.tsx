"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import menuData from "./menuData";

const Header = () => {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating, and lock page scroll while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // On Green Passport pages the main action is registering for the programme.
  const onPassport = pathname.startsWith("/green-passport");
  const cta = onPassport
    ? { href: "/green-passport#register", label: "Register" }
    : { href: "/join-us", label: "Join us" };

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    if (path.startsWith("/#")) return false;
    return pathname.startsWith(path);
  };

  return (
    <header
      className={`fixed left-0 top-0 z-[9999] w-full border-b bg-white/95 backdrop-blur transition-shadow duration-300 ${
        scrolled ? "border-stroke shadow-two" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[88px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-10">
        {/* Logo */}
        <Link
          href="/"
          aria-label="nGreenTech home"
          className="relative block h-14 w-40 shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary/50 xl:w-48"
        >
          <Image
            src="/images/logo/Ngreen-logo.png"
            alt="nGreenTech logo"
            fill
            sizes="192px"
            className="object-contain object-left"
            priority
          />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {menuData.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.id}>
                  <Link
                    href={item.path}
                    aria-current={active ? "page" : undefined}
                    className={`group relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-dark/80 hover:bg-primary/5 hover:text-primary"
                    }`}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            href="/green-passport/login"
            className="hidden whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-dark/80 transition-colors hover:bg-primary/5 hover:text-primary xl:block"
          >
            Sign in
          </Link>
          <Link
            href={cta.href}
            className="whitespace-nowrap rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90 xl:px-6"
          >
            {cta.label}
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-stroke text-dark outline-none transition hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary/50 lg:hidden"
        >
          <span className="sr-only">Menu</span>
          <span
            className={`absolute h-0.5 w-5 bg-dark transition-all duration-300 ${
              open ? "rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 bg-dark transition-all duration-300 ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 bg-dark transition-all duration-300 ${
              open ? "-rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full overflow-y-auto border-t border-stroke bg-white shadow-two transition-all duration-300 lg:hidden ${
          open
            ? "visible max-h-[calc(100vh-88px)] opacity-100"
            : "invisible max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="px-4 pb-6 pt-3 sm:px-6">
          <ul className="divide-y divide-stroke/70">
            {menuData.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.id}>
                  <Link
                    href={item.path}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between py-3.5 text-base font-medium ${
                      active ? "text-primary" : "text-dark"
                    }`}
                  >
                    {item.title}
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              href="/green-passport/login"
              className="rounded-full border border-primary px-5 py-3 text-center text-sm font-semibold text-primary transition hover:bg-primary/5"
            >
              Sign in
            </Link>
            <Link
              href={cta.href}
              className="rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-white shadow-btn transition hover:bg-primary/90"
            >
              {cta.label}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
