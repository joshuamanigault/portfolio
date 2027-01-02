import { siteConfig } from "./site";

export interface Role {
  role: string;
  organization: string;
  href: string;
  logo: string;
  /** Draw the logo on a dark square, for marks that vanish on a light page. */
  darkLogo?: boolean;
}

export interface ProfileLink {
  label: string;
  href: string;
  /** Shown beside the label. */
  handle?: string;
  /** Shown at the right edge. */
  detail?: string;
}

export interface FeaturedProject {
  name: string;
  tagline: string;
  /** The one fact in the pill. */
  fact: string;
  context: string;
  href: string;
  palette: "maroon" | "lilac" | "yellow";
  media:
    | { kind: "video"; src: string; poster: string; label: string }
    | { kind: "cutout"; src: string; width: number; height: number; alt: string };
}

export interface EarlierProject {
  name: string;
  description: string;
  year: string;
  href: string;
  image: string;
}

export const currentRoles: Role[] = [
  {
    role: "Student Research",
    organization: "The Luminosity Lab",
    href: "https://theluminositylab.com",
    logo: "/images/logos/luminosity_lab_logo.png",
    darkLogo: true,
  },
  {
    role: "CS",
    organization: "Arizona State University",
    href: "https://www.asu.edu",
    logo: "/images/logos/asu_logo.png",
  },
];

export const previousRoles: Role[] = [
  {
    role: "Code for Good",
    organization: "JPMorgan Chase",
    href: "https://www.jpmorganchase.com/careers/explore-opportunities/programs/tfsg-hackathons",
    logo: "/images/logos/jpmorganchase_logo.png",
  },
  {
    role: "SWE Intern",
    organization: "Raytheon",
    href: "https://www.rtx.com/raytheon",
    logo: "/images/logos/raytheon_logo.svg",
  },
  {
    role: "SWE Intern",
    organization: "Cita Marketplace",
    href: "https://www.citamarketplace.com",
    logo: "/images/logos/cita_marketplace_logo.svg",
  },
];

// The Resume row goes last, with detail "pdf", once there is a PDF to link.
export const profileLinks: ProfileLink[] = [
  { label: "TikTok", handle: "@joshdoescode", href: siteConfig.socials.tiktok },
  { label: "GitHub", handle: "joshuamanigault", href: siteConfig.socials.github },
  { label: "LinkedIn", handle: "joshuamanigault", href: siteConfig.socials.linkedin },
  { label: "Email", detail: siteConfig.email, href: siteConfig.socials.email },
];

/** The first project gets the large card. */
export const featuredProjects: FeaturedProject[] = [
  {
    name: "ASU ProfessorView",
    tagline: "Rate My Professor reviews, right inside ASU’s class search",
    fact: "2,300 users",
    context: "2025 · open source",
    href: "/projects/asu-professorview",
    palette: "maroon",
    media: {
      kind: "video",
      src: "/videos/asu-professorview-card.mp4",
      poster: "/images/projects/asu-professorview-card.jpg",
      label: "ASU ProfessorView demo",
    },
  },
  {
    name: "Marrow",
    tagline: "Real fossil CT scans, explorable in 3D",
    fact: "built in 24 hours",
    context: "2026 · hackathon",
    href: "/projects/marrow",
    palette: "lilac",
    media: {
      kind: "video",
      src: "/videos/marrow-card.mp4",
      poster: "/images/projects/marrow-card.jpg",
      label: "Marrow demo",
    },
  },
  {
    name: "KiP",
    tagline: "A learning robot that students 3D print",
    fact: "1,500+ students",
    context: "2026 · developer",
    href: "https://www.withkip.com",
    palette: "yellow",
    media: {
      kind: "cutout",
      src: "/images/projects/kip.webp",
      width: 821,
      height: 900,
      alt: "KiP, a small teal robot with orange wheels and two screens for eyes",
    },
  },
];

export const earlierProjects: EarlierProject[] = [
  {
    name: "ASL Detection",
    description: "Sign language recognition through your webcam",
    year: "2024",
    href: "https://github.com/joshuamanigault/realtime-asl-detection",
    image: "/images/projects/asl-detection-card.jpg",
  },
];
