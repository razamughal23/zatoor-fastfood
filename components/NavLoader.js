"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Slim top progress bar shown while moving between pages.
 * Starts when an internal link is clicked, trickles forward,
 * and completes as soon as the new route is active.
 */
export default function NavLoader() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [width, setWidth] = useState(0);
  const firstRender = useRef(true);
  const trickle = useRef(null);

  // Complete the bar when the route actually changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    clearInterval(trickle.current);
    setWidth(100);
    const t = setTimeout(() => {
      setActive(false);
      setWidth(0);
    }, 300);
    return () => clearTimeout(t);
  }, [pathname]);

  // Start the bar on internal link clicks.
  useEffect(() => {
    function onClick(e) {
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("/")) return;
      if (a.target === "_blank") return;
      if (href === window.location.pathname) return;
      setActive(true);
      setWidth(15);
      let w = 15;
      clearInterval(trickle.current);
      trickle.current = setInterval(() => {
        w = Math.min(w + Math.random() * 12, 85);
        setWidth(w);
      }, 200);
      // Safety: never leave the bar spinning forever.
      setTimeout(() => {
        clearInterval(trickle.current);
        setActive(false);
        setWidth(0);
      }, 5000);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearInterval(trickle.current);
    };
  }, []);

  if (!active && width === 0) return null;
  return (
    <div className="nav-progress" aria-hidden="true">
      <div className="nav-progress-bar" style={{ width: width + "%" }} />
    </div>
  );
}
