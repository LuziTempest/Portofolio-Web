export function alignInitialSection(section: HTMLElement) {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const hash = `#${section.id}`;
  if (window.location.hash !== hash || navigation?.type !== "navigate") return 0;

  // Earlier sticky sections add their scroll space after the browser first resolves the fragment.
  return requestAnimationFrame(() => {
    if (window.location.hash === hash) section.scrollIntoView({ block: "start", behavior: "instant" });
  });
}
