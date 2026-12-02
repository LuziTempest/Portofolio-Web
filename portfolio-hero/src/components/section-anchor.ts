export function savedProjectsOffset() {
  const state: unknown = window.history.state;
  if (!state || typeof state !== "object" || !("portfolioProjectsOffset" in state)) return null;
  const offset = state.portfolioProjectsOffset;
  return typeof offset === "number" && Number.isFinite(offset) ? offset : null;
}

export function alignInitialSection(section: HTMLElement) {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const hash = `#${section.id}`;
  if (window.location.hash !== hash || navigation?.type !== "navigate") return 0;

  // Earlier sticky sections add their scroll space after the browser first resolves the fragment.
  return requestAnimationFrame(() => {
    if (window.location.hash !== hash || savedProjectsOffset() !== null) return;
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top, behavior: "instant" });
  });
}
