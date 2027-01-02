import Link from "next/link";
import { Section } from "@/components/section";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <Section fullHeight className="text-center">
        <div>
          <h1 className="text-foreground mb-2 text-6xl font-bold">404</h1>
          <p className="text-muted mb-6 text-lg">This page doesn&apos;t exist.</p>
          <Link href="/" className="text-accent transition-colors hover:underline">
            Go back home
          </Link>
        </div>
      </Section>
    </SiteShell>
  );
}
