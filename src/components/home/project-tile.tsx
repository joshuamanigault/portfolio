import Image from "next/image";
import { CardLink } from "@/components/card-transition";
import { ViewportVideo } from "@/components/viewport-video";
import type { FeaturedProject } from "@/data/home";
import { cn } from "@/lib/utils";
import styles from "./project-tile.module.css";

interface ProjectTileProps {
  project: FeaturedProject;
  size?: "large" | "small";
}

export function ProjectTile({ project, size = "large" }: ProjectTileProps) {
  const { name, tagline, fact, context, href, palette, media } = project;
  const external = href.startsWith("http");

  // The data-morph parts become the project page's header. See lib/card-transition.ts.
  const tile = (
    <div
      className={cn(styles.tile, styles[palette], size === "small" && styles.small)}
      data-morph="card"
    >
      <div className={styles.meta}>
        <span className={styles.fact} data-morph="fact">
          {fact}
        </span>
        <span data-morph="context">{context}</span>
      </div>
      <h3 className={styles.name} data-morph="title">
        {name}
      </h3>
      <p className={styles.tagline} data-morph="line">
        {tagline}
      </p>
      <div
        className={cn(styles.media, media.kind === "cutout" && styles.cutout)}
        data-morph="footage"
      >
        {media.kind === "video" ? (
          <ViewportVideo
            src={media.src}
            poster={media.poster}
            label={media.label}
            pauseForReducedMotion
          />
        ) : (
          <Image
            src={media.src}
            width={media.width}
            height={media.height}
            sizes="240px"
            alt={media.alt}
          />
        )}
      </div>
    </div>
  );

  return external ? (
    <a className={styles.link} href={href} target="_blank" rel="noreferrer">
      {tile}
    </a>
  ) : (
    <CardLink className={styles.link} href={href} data-project={href.split("/").pop()}>
      {tile}
    </CardLink>
  );
}
