import type { ReactNode } from "react";
import { SiteFooter } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";

/** Header and footer for every page except the homepage, which has its own layout. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
