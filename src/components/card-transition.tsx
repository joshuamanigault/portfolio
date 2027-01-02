"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, type ComponentProps } from "react";
import { followLink, handleTraversal, pageArrived } from "@/lib/card-transition";

/** Sits in the root layout, so it is there on both sides of a page change. */
export function CardTransition() {
  const pathname = usePathname();

  useLayoutEffect(() => pageArrived(pathname), [pathname]);

  // Registered once, so it stays ahead of Next's own listener, which is added later.
  useEffect(() => {
    window.addEventListener("popstate", handleTraversal, true);
    return () => window.removeEventListener("popstate", handleTraversal, true);
  }, []);

  return null;
}

/** A link between the homepage and a project page, or between project pages. */
export function CardLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (followLink(router, href)) event.preventDefault();
      }}
    />
  );
}
