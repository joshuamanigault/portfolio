import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CardLink } from "@/components/card-transition";
import { HomeThemeToggle } from "@/components/home/home-theme-toggle";
import homeStyles from "@/components/home/home.module.css";
import tileStyles from "@/components/home/project-tile.module.css";
import { ProjectFootage } from "@/components/project/project-footage";
import styles from "@/components/project/project-page.module.css";
import { featuredProjects } from "@/data/home";
import {
  projects,
  projectStories,
  formatProjectPeriod,
  getProjectSummary,
} from "@/data/projects";
import { siteConfig } from "@/data/site";
import type { Project } from "@/data/types";
import { figtree } from "@/lib/fonts";
import { cn } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((project) => project.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: project.title,
      description: project.description,
      url: `/projects/${slug}`,
      images: project.images,
    },
  };
}

const getCard = ({ slug }: Project) =>
  featuredProjects.find(({ href }) => href === `/projects/${slug}`);

/** The words on the homepage card, or the nearest thing for a project without one. */
function getHeader(project: Project) {
  const card = getCard(project);
  if (card) return card;
  const { tagline, metric } = getProjectSummary(project);
  return {
    name: project.title,
    tagline: tagline.replace(/\.$/, ""),
    fact: metric,
    context: formatProjectPeriod(project),
    palette: undefined,
  };
}

/** The next project with a card and a page here. KiP's card leads to its own site. */
function getNextProject(project: Project) {
  const withCards = projects.filter(getCard);
  return withCards[(withCards.indexOf(project) + 1) % withCards.length];
}

function OutwardArrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4.5 11.5 7-7M5.5 4.5h6v6" />
    </svg>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((project) => project.slug === slug);
  if (!project) notFound();

  const header = getHeader(project);
  const story = projectStories[slug];
  const next = getNextProject(project);
  const nextHeader = getHeader(next);
  const links = [
    { label: "Get the Chrome extension", href: project.liveUrl },
    { label: "Source code on GitHub", href: project.githubUrl },
  ].filter((link) => link.href);

  return (
    <div className={cn(figtree.className, homeStyles.home)}>
      <main id="main-content" className={styles.wrap} data-project={slug}>
        <div className={styles.bar}>
          <CardLink
            href="/"
            className={styles.back}
            aria-label={`${siteConfig.name}, back to homepage`}
          >
            <svg
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 9H3.5M8 4 3 9l5 5" />
            </svg>
            {siteConfig.name}
          </CardLink>
          <HomeThemeToggle />
        </div>

        <div className={styles.hero}>
          <header
            className={cn(
              styles.header,
              header.palette ? tileStyles[header.palette] : styles.neutral
            )}
            data-morph="card"
          >
            <div className={tileStyles.meta}>
              <span className={tileStyles.fact} data-morph="fact">
                {header.fact}
              </span>
              <span data-morph="context">{header.context}</span>
            </div>
            <h1 className={styles.title} data-morph="title">
              {header.name}
            </h1>
            <p className={styles.tagline} data-morph="line">
              {header.tagline}
            </p>
          </header>

          {project.demo ? (
            <ProjectFootage demo={project.demo} label={`${header.name} demo`} />
          ) : (
            project.screenshot && (
              <figure className={styles.footage}>
                <Image
                  className={styles.screenshot}
                  src={project.screenshot.src}
                  width={project.screenshot.width}
                  height={project.screenshot.height}
                  alt={project.screenshot.alt}
                  preload
                  sizes="(min-width: 1160px) 736px, (min-width: 881px) calc(100vw - 424px), calc(100vw - 40px)"
                />
              </figure>
            )
          )}
        </div>

        <div className={styles.side}>
          <section className={styles.links} aria-labelledby="links">
            <h2 id="links" className={homeStyles.heading}>
              Links
            </h2>
            <div className={styles.actions}>
              {links.map(({ label, href }) => (
                <a
                  key={label}
                  className={styles.action}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {label}
                  <OutwardArrow />
                </a>
              ))}
            </div>
          </section>
          <section className={styles.built} aria-labelledby="built-with">
            <h2 id="built-with" className={homeStyles.heading}>
              Built with
            </h2>
            <p>{project.techStack.join(", ")}</p>
            <p>{story.technology}</p>
          </section>
        </div>

        <div className={styles.text}>
          <section aria-labelledby="about">
            <h2 id="about" className={homeStyles.heading}>
              About
            </h2>
            {story.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          <section aria-labelledby="how-it-works">
            <h2 id="how-it-works" className={homeStyles.heading}>
              How it works
            </h2>
            <ol className={styles.steps}>
              {story.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </div>

        <nav className={styles.next} aria-labelledby="next">
          <div className={styles.nextTop}>
            <h2 id="next" className={homeStyles.heading}>
              Next
            </h2>
            <CardLink href="/" className={styles.all}>
              all projects
            </CardLink>
          </div>
          <CardLink href={`/projects/${next.slug}`} className={styles.nextRow}>
            <b>{nextHeader.name}</b>
            <span className={styles.nextTagline}>{nextHeader.tagline}</span>
            <span className={styles.year}>{next.dates.started.slice(0, 4)}</span>
          </CardLink>
        </nav>
      </main>
    </div>
  );
}
