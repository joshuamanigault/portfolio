type ProjectCategory = "web" | "mobile" | "backend" | "fullstack" | "other";

export interface ProjectDemo {
  src: string;
  poster: string;
  /** Where playback starts, in seconds. The poster is this frame. */
  start: number;
  /** CSS aspect-ratio of the video. */
  aspectRatio: string;
  caption: string;
  /** Phones show only the left side, so small text stays readable. */
  cropOnPhones?: boolean;
}

export interface Project {
  title: string;
  slug: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  images: string[];
  demo?: ProjectDemo;
  /** Shown on the project page when there is no demo. */
  screenshot?: { src: string; width: number; height: number; alt: string };
  category: ProjectCategory;
  /** YYYY or YYYY-MM. Only the year is shown. */
  dates: {
    started: string;
    completed?: string;
  };
}

export interface SiteConfig {
  name: string;
  title: string;
  /** Date of the latest content or design revision (YYYY-MM-DD). */
  updatedAt: string;
  description: string;
  url: string;
  email: string;
  socials: {
    github: string;
    linkedin: string;
    tiktok: string;
    email: string;
  };
}
