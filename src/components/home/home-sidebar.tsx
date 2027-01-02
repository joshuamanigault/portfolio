import Image from "next/image";
import { AsciiHorse } from "@/components/ascii-horse";
import { SpotifyStatus } from "@/components/spotify-status";
import {
  currentRoles,
  previousRoles,
  profileLinks,
  type ProfileLink,
  type Role,
} from "@/data/home";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";
import { HomeThemeToggle } from "./home-theme-toggle";
import { LocationPill } from "./location-pill";
import { StickySidebar } from "./sticky-sidebar";
import styles from "./home.module.css";

function RoleRow({ role }: { role: Role }) {
  return (
    <a
      className={cn(styles.row, styles.role)}
      href={role.href}
      target="_blank"
      rel="noreferrer"
    >
      <span className={styles.roleName}>{role.role}</span>
      <Image
        className={cn(styles.logo, role.darkLogo && styles.darkLogo)}
        src={role.logo}
        alt=""
        width={22}
        height={22}
        loading="eager"
      />
      <b>{role.organization}</b>
    </a>
  );
}

function ProfileRow({ link }: { link: ProfileLink }) {
  const external = link.href.startsWith("http");
  return (
    <a
      className={cn(styles.row, styles.profile)}
      href={link.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      <b>{link.label}</b>
      {link.handle && <span>{link.handle}</span>}
      {link.detail && <span className={styles.detail}>{link.detail}</span>}
    </a>
  );
}

export function HomeSidebar() {
  return (
    <StickySidebar>
      <div className={styles.top}>
        <h1 className={styles.name}>{siteConfig.name}</h1>
        <HomeThemeToggle />
      </div>
      <p className={styles.bio}>
        I’m a computer science junior. I also co‑founded <b>It Starts With Us</b>, which
        supports students through tutoring and mentorship.
      </p>

      <div className={styles.status}>
        <SpotifyStatus />
        <LocationPill />
      </div>

      <h2 className={styles.heading}>Currently</h2>
      {currentRoles.map((role) => (
        <RoleRow key={role.organization} role={role} />
      ))}

      <h2 className={styles.heading}>Previously</h2>
      {previousRoles.map((role) => (
        <RoleRow key={role.organization} role={role} />
      ))}

      <h2 id="elsewhere" className={styles.heading}>
        Elsewhere
      </h2>
      <nav aria-labelledby="elsewhere">
        {profileLinks.map((link) => (
          <ProfileRow key={link.label} link={link} />
        ))}
      </nav>

      <div className={styles.sideHorse}>
        <AsciiHorse />
      </div>
    </StickySidebar>
  );
}
