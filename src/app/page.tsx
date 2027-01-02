import type { Viewport } from "next";
import { AsciiHorse } from "@/components/ascii-horse";
import { GitHubContributions } from "@/components/github-contributions";
import { EarlierRow } from "@/components/home/earlier-row";
import { HomeSidebar } from "@/components/home/home-sidebar";
import { ProjectTile } from "@/components/home/project-tile";
import styles from "@/components/home/home.module.css";
import { earlierProjects, featuredProjects } from "@/data/home";
import { figtree } from "@/lib/fonts";
import { cn } from "@/lib/utils";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function HomePage() {
  const [lead, ...others] = featuredProjects;

  return (
    <div className={cn(figtree.className, styles.home)}>
      <div className={styles.wrap}>
        <HomeSidebar />

        <main id="main-content" className={styles.feed}>
          {/* The project pages link back to /#projects. */}
          <section
            id="projects"
            className={styles.projects}
            aria-labelledby="projects-heading"
          >
            <h2 id="projects-heading" className={styles.heading}>
              Projects
            </h2>
            <ProjectTile project={lead} />
            <div className={styles.pair}>
              {others.map((project) => (
                <ProjectTile key={project.name} project={project} size="small" />
              ))}
            </div>
          </section>

          <section aria-labelledby="building-heading">
            <h2 id="building-heading" className={styles.heading}>
              Building
            </h2>
            <GitHubContributions />
          </section>

          <section aria-labelledby="earlier-heading">
            <h2 id="earlier-heading" className={styles.heading}>
              Earlier
            </h2>
            {earlierProjects.map((project) => (
              <EarlierRow key={project.name} project={project} />
            ))}
          </section>

          <div className={styles.feedEnd}>
            <div className={styles.feedHorse}>
              <AsciiHorse />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
