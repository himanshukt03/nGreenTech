"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import HashLinkScroller from "@/components/HashLinkScroller";
import Header from "@/components/Header";
import ScrollToTop from "@/components/ScrollToTop";

// The Green Passport dashboards (school / host / admin) are full-screen apps with their own sidebar and top bar,
// so the marketing header and footer are hidden there. Everything else keeps the normal site chrome.
const DASHBOARD = /^\/green-passport\/(school|host|reverta)(\/|$)/;

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  if (DASHBOARD.test(pathname)) return <>{children}</>;
  return (
    <>
      <HashLinkScroller />
      <Header />
      {children}
      <Footer />
      <ScrollToTop />
    </>
  );
}
