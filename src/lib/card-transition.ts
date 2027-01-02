/**
 * Turns a homepage card into its project page's header, and back.
 *
 * Both sides mark the same parts with data-morph, inside an element with
 * data-project. The look of the animation is in globals.css, under .card-morph.
 */

const HOME = "/";
const PROJECT_PATH = /^\/projects\/[^/]+$/;
/** Give up on animating when the next page is this slow to arrive. */
const PATIENCE_MS = 1_000;

/** The page on screen. The address bar can be one step ahead of it. */
let shownPath = "";
let arrived: (() => void) | undefined;
let latestRun = 0;
let homeScroll = 0;
let previousPath: string | undefined;

function canAnimate(from: string, to: string) {
  const known = (path: string) => path === HOME || PROJECT_PATH.test(path);
  return (
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    from !== to &&
    known(from) &&
    known(to)
  );
}

function findProject(slug: string) {
  return document.querySelector<HTMLElement>(`[data-project="${slug}"]`);
}

function isOnScreen(element: Element) {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

function nameParts(project: HTMLElement, isHome: boolean) {
  for (const part of project.querySelectorAll<HTMLElement>("[data-morph]")) {
    part.style.viewTransitionName = part.dataset.morph!;
    // The card clips its footage, which runs past the bottom edge. Nothing clips it
    // during the animation, so end it exactly at the edge.
    if (isHome && part.dataset.morph === "footage") {
      part.style.marginBottom = getComputedStyle(part).translate.split(" ")[1] ?? "0px";
    }
  }
}

function clearNames() {
  for (const part of document.querySelectorAll<HTMLElement>("[data-morph]")) {
    part.style.viewTransitionName = "";
    part.style.marginBottom = "";
  }
}

/** Runs `navigate`, animating from the page on screen to `to`. */
function animate(navigate: () => void, from: string, to: string) {
  const root = document.documentElement;
  const run = ++latestRun;
  const slug = (from === HOME ? to : from).split("/").pop()!;

  clearNames();
  root.classList.add("card-morph");

  // Between projects, or once the header has scrolled away, the page just fades.
  const before = from === HOME || to === HOME ? findProject(slug) : null;
  const card = before?.querySelector('[data-morph="card"]');
  const morphs = Boolean(card && isOnScreen(card));
  if (before && card && morphs) {
    root.style.setProperty("--morph-card", getComputedStyle(card).backgroundColor);
    nameParts(before, from === HOME);
  }

  const transition = document.startViewTransition(async () => {
    const arrival = new Promise<void>((resolve) => {
      arrived = resolve;
    });
    const patience = setTimeout(() => {
      transition.skipTransition();
      arrived?.();
    }, PATIENCE_MS);
    navigate();
    await arrival;
    clearTimeout(patience);
    clearNames();

    const after = findProject(slug);
    if (to !== HOME) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      window.scrollTo({ top: homeScroll, behavior: "instant" });
      if (after && !isOnScreen(after)) {
        after.scrollIntoView({ block: "center", behavior: "instant" });
      }
      after?.focus({ preventScroll: true });
    }
    if (after && morphs) nameParts(after, to === HOME);
  });

  transition.ready.catch(() => undefined);
  transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (run !== latestRun) return;
      clearNames();
      root.classList.remove("card-morph");
    });
}

interface AppRouter {
  push: (href: string) => void;
  back: () => void;
}

/** Follows a link. Returns false when the link should navigate by itself. */
export function followLink(router: AppRouter, to: string): boolean {
  const from = window.location.pathname;
  // Going back keeps the homepage's scroll position and the browser history tidy.
  const isReturn = to === HOME && previousPath === HOME;
  previousPath = from;

  if (from === HOME) {
    homeScroll = window.scrollY;
    // Restored by hand below, or the browser would scroll the page before it changes.
    window.history.scrollRestoration = "manual";
  }

  const navigate = () => (isReturn ? router.back() : router.push(to));
  if (canAnimate(from, to)) animate(navigate, from, to);
  else if (isReturn) navigate();
  else return false;
  return true;
}

/** Records the page now on screen, and tells a waiting animation about it. */
export function pageArrived(path: string) {
  shownPath = path;
  const animated = Boolean(arrived);
  arrived?.();
  arrived = undefined;
  if (path !== HOME) return;
  if (!animated && window.history.scrollRestoration === "manual") {
    window.scrollTo({ top: homeScroll, behavior: "instant" });
  }
  window.history.scrollRestoration = "auto";
}

/** Animates the browser's own back and forward buttons. */
export function handleTraversal(event: PopStateEvent) {
  const from = shownPath;
  const to = window.location.pathname;
  // Either one of our own navigations, or not an entry made by Next.
  if (arrived || !event.state?.__NA) return;
  previousPath = undefined;
  if (from === HOME) homeScroll = window.scrollY;
  if (!canAnimate(from, to)) return;

  // Hold the event back from Next until the current page has been captured.
  event.stopImmediatePropagation();
  const { state } = event;
  animate(() => window.dispatchEvent(new PopStateEvent("popstate", { state })), from, to);
}
