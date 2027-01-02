"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { EarlierProject } from "@/data/home";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const PEEK_WIDTH = 300;
const EDGE = 24;

/** One line per project. Its picture follows the pointer, or sits above the row on keyboard focus. */
export function EarlierRow({ project }: { project: EarlierProject }) {
  const rowRef = useRef<HTMLAnchorElement>(null);
  const peekRef = useRef<HTMLImageElement>(null);

  const show = (x: number, y: number) => {
    const peek = peekRef.current;
    if (!peek) return;
    const left = Math.min(window.innerWidth - PEEK_WIDTH - EDGE, Math.max(EDGE, x));
    peek.style.translate = `${left}px ${Math.max(16, y)}px`;
    peek.dataset.visible = "true";
  };
  const hide = () => {
    if (peekRef.current) peekRef.current.dataset.visible = "false";
  };
  const showAboveRow = () => {
    const row = rowRef.current;
    if (!row?.matches(":focus-visible")) return hide();
    const { right, top } = row.getBoundingClientRect();
    show(right - 420, top - 196);
  };

  useEffect(() => {
    // Tabbing to the row can scroll the page, so a focused row keeps its picture.
    window.addEventListener("scroll", showAboveRow, { passive: true });
    return () => window.removeEventListener("scroll", showAboveRow);
  });

  return (
    <>
      <a
        ref={rowRef}
        className={cn(styles.row, styles.earlier)}
        href={project.href}
        target="_blank"
        rel="noreferrer"
        onMouseMove={(event) => show(event.clientX + 20, event.clientY - 205)}
        onMouseLeave={hide}
        onFocus={showAboveRow}
        onBlur={hide}
      >
        <b>{project.name}</b>
        <span className={styles.earlierDescription}>{project.description}</span>
        <span className={styles.year}>{project.year}</span>
      </a>
      <Image
        ref={peekRef}
        className={styles.peek}
        src={project.image}
        alt=""
        width={638}
        height={478}
        sizes={`${PEEK_WIDTH}px`}
      />
    </>
  );
}
