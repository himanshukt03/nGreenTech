"use client";

import { useEffect } from "react";

// Next's router ignores a click on a link to the URL you are already on, so once "#register" is in the address bar,
// clicking "Register" again does nothing. This listens for clicks on any link that points at a section of the current
// page and scrolls there smoothly itself, every time. Links to other pages are left to the router as usual; the
// router then jumps to the section on arrival, and the scroll-margin in styles/index.css keeps it clear of the header.
export default function HashLinkScroller() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;

      const url = new URL(link.href, window.location.href);
      if (!url.hash || url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname || url.search !== window.location.search) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      if (window.location.hash !== url.hash) {
        // Keep Next's own history state so back/forward keep working with the router.
        window.history.pushState(window.history.state, "", url.hash);
      }
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    };

    // Capture phase runs before React's handlers, so next/link sees defaultPrevented and stays out of the way.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
