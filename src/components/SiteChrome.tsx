"use client";

import { usePathname } from "next/navigation";

/** Hides storefront chrome (navbar, footer, cart) on admin routes. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
