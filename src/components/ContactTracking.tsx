"use client";

import { useEffect } from "react";
import { trackContact } from "@/lib/trackContact";

/** One listener for every email and phone link on the site. */
export function ContactTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="mailto:"], a[href^="tel:"]');
      if (link) trackContact(link.getAttribute("href")!.startsWith("tel:") ? "phone" : "email");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
