import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./home-theme-toggle.module.css";

const rayAngles = [0, 45, 90, 135, 180, 225, 270, 315];

export function HomeThemeToggle() {
  return (
    <ThemeToggle className={styles.button}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <mask id="moon-bite">
            <rect x="-6" y="-6" width="36" height="36" fill="#fff" />
            <circle className={styles.bite} cx="18.6" cy="8.6" r="7.5" fill="#000" />
          </mask>
        </defs>
        <circle
          className={styles.disc}
          cx="12"
          cy="12"
          r="4.5"
          fill="currentColor"
          mask="url(#moon-bite)"
        />
        <g
          className={styles.rays}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {rayAngles.map((angle) => (
            <path key={angle} d="M12 3.6V2" transform={`rotate(${angle} 12 12)`} />
          ))}
        </g>
      </svg>
    </ThemeToggle>
  );
}
