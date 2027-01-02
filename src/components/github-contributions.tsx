"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";
import styles from "./github-contributions.module.css";

type Day = { date: string; count: number; level: number };

const WEEKS = 53;
const TOOLTIP_WIDTH = 200;
const TOOLTIP_GAP = 8;
const TOOLTIP_SPACE = 100;

function isDay(day: Day) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    Number.isInteger(day.count) &&
    day.count >= 0 &&
    Number.isInteger(day.level) &&
    day.level >= 0 &&
    day.level <= 4
  );
}

async function fetchDays(username: string, signal: AbortSignal): Promise<Day[]> {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    { signal }
  );
  if (!response.ok) throw new Error("Contribution request failed");
  const { contributions } = await response.json();
  if (
    !Array.isArray(contributions) ||
    !contributions.length ||
    !contributions.every(isDay)
  ) {
    throw new Error("Invalid contribution data");
  }
  return contributions;
}

/** Sunday-to-Saturday columns ending this week. Always 53 wide, so the height never changes. */
function toGrid(days: Day[]): (Day | undefined)[] {
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const slots = [...Array<undefined>(offset).fill(undefined), ...days];
  const extraWeeks = Math.max(0, Math.ceil(slots.length / 7) - WEEKS);
  return slots.slice(extraWeeks * 7);
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const formatDate = (day: Day) => dateFormatter.format(new Date(`${day.date}T00:00:00Z`));
const formatCount = ({ count }: Day) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "contribution" : "contributions"}`;
const levelColor = (level: number) =>
  ({ "--dot": `var(--level-${level})` }) as CSSProperties;

/** How far each arrow key moves through the grid, which runs down each week. */
const arrowSteps: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

interface Tooltip {
  day: Day;
  style: CSSProperties;
}

/** Places the tooltip over a dot, inside the chart, or below it near the top of the window. */
function tooltipPosition(dot: HTMLElement, chart: HTMLElement): CSSProperties {
  const center = dot.offsetLeft + dot.offsetWidth / 2;
  const left = Math.min(
    chart.clientWidth - TOOLTIP_WIDTH,
    Math.max(0, center - TOOLTIP_WIDTH / 2)
  );
  return dot.getBoundingClientRect().top > TOOLTIP_SPACE
    ? { left, bottom: chart.clientHeight - dot.offsetTop + TOOLTIP_GAP }
    : { left, top: dot.offsetTop + dot.offsetHeight + TOOLTIP_GAP };
}

/** One dot per day, all the same size. The colour is GitHub's own level for the day. */
function ContributionGrid({ days }: { days: Day[] }) {
  const chartRef = useRef<HTMLDivElement>(null);
  const grid = toGrid(days);
  // One tab stop for the whole chart, starting at today. Arrow keys move between days.
  const [activeIndex, setActiveIndex] = useState(grid.length - 1);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  useEffect(() => {
    // Touch screens have no pointer to move away, so a tap elsewhere closes it.
    const closeOutside = (event: PointerEvent) => {
      if (!chartRef.current?.contains(event.target as Node)) setTooltip(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  const show = (event: SyntheticEvent) => {
    const dot = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");
    const day = dot && grid[Number(dot.dataset.index)];
    if (!day || !chartRef.current) return setTooltip(null);
    setTooltip({ day, style: tooltipPosition(dot, chartRef.current) });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setTooltip(null);
    const step = arrowSteps[event.key];
    if (!step) return;
    event.preventDefault();
    chartRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex + step}"]`)
      ?.focus();
  };

  return (
    <div
      ref={chartRef}
      className={styles.chart}
      role="group"
      aria-label="Daily GitHub contributions. Use the arrow keys to move between days."
      onPointerOver={show}
      onPointerLeave={() => setTooltip(null)}
      onClick={show}
      onFocus={(event) => {
        setActiveIndex(Number(event.target.dataset.index));
        show(event);
      }}
      onBlur={() => setTooltip(null)}
      onKeyDown={onKeyDown}
    >
      {grid.map((day, index) =>
        day ? (
          <button
            key={index}
            type="button"
            className={styles.day}
            style={levelColor(day.level)}
            data-index={index}
            tabIndex={index === activeIndex ? 0 : -1}
            aria-label={`${formatCount(day)} on ${formatDate(day)}`}
          />
        ) : (
          <span key={index} />
        )
      )}
      {tooltip && (
        <div className={styles.tooltip} style={tooltip.style} aria-hidden="true">
          <strong>{formatCount(tooltip.day)}</strong>
          <span>{formatDate(tooltip.day)}</span>
        </div>
      )}
    </div>
  );
}

/** Grey dots in the same places, until the data arrives. */
function EmptyGrid() {
  return (
    <div className={styles.chart} aria-hidden="true">
      {Array.from({ length: WEEKS * 7 }, (_, index) => (
        <span key={index} className={styles.day} style={levelColor(0)} />
      ))}
    </div>
  );
}

interface GitHubContributionsProps {
  username?: string;
}

export function GitHubContributions({
  username = "joshuamanigault",
}: GitHubContributionsProps) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchDays(username, controller.signal)
      .then(setDays)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [username]);

  const total = days?.reduce((sum, day) => sum + day.count, 0).toLocaleString("en-US");

  return (
    <>
      {days ? <ContributionGrid days={days} /> : <EmptyGrid />}
      <p className={styles.note}>
        {failed ? (
          <>
            Contributions didn’t load.{" "}
            <a href={`https://github.com/${username}`}>See them on GitHub</a>
          </>
        ) : total ? (
          `${total} contributions in the last year`
        ) : (
          "Loading contributions…"
        )}
      </p>
    </>
  );
}
