import { Fragment } from "react";
import { siteConfig } from "@/data/site";

const siteLinks = [
  { label: "github", href: siteConfig.socials.github },
  { label: "linkedin", href: siteConfig.socials.linkedin },
  { label: "tiktok", href: siteConfig.socials.tiktok },
  { label: "email", href: siteConfig.socials.email },
];

export function SiteFooter() {
  return (
    <footer className="site-footer container-main">
      <p>
        &copy; {new Date().getFullYear()} {siteConfig.name}
      </p>
      <nav aria-label="Social and contact links" className="footer-links">
        {siteLinks.map(({ label, href }, index) => (
          <Fragment key={label}>
            {index > 0 && <span aria-hidden="true">·</span>}
            <a
              href={href}
              className="nav-link"
              target={label === "email" ? undefined : "_blank"}
              rel={label === "email" ? undefined : "noopener noreferrer"}
            >
              {label}
            </a>
          </Fragment>
        ))}
      </nav>
    </footer>
  );
}
