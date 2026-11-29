"use client";
import { useEffect } from "react";

// Service worker registration — runs on every page via the root layout.
// updateViaCache: 'none' so a new sw.js is always picked up from the network.
export default function SwRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {
        // If the SW fails to register the app still works — only the
        // install/offline extras are missing.
      });
  }, []);
  return null;
}
