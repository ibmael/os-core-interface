/** Long enough to register as a moment, short enough not to be a wait. */
const SHORTEST = 1500;
const OPENING = 1300;

const splash = () => document.getElementById('splash');

/** Resolves once the splash screen has had its moment. At once if there is none. */
export function splashSeen(): Promise<void> {
  // performance.now() counts from the start of the page load.
  const left = splash() ? SHORTEST - performance.now() : 0;
  return new Promise((done) => setTimeout(done, Math.max(0, left)));
}

/** Opens the splash screen from index.html like a lens, then removes it. */
export function openSplash(): void {
  const element = splash();
  element?.classList.add('open');
  setTimeout(() => element?.remove(), OPENING);
}
