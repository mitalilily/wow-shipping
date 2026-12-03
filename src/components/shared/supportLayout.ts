let pending: number | undefined;

/** Keep the existing scroll journey in sync with native disclosure controls. */
export function refreshSupportLayout() {
  if (pending !== undefined) cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    pending = undefined;
    const runtime = window.__WOW_RUNTIME__;
    runtime?.lenis?.resize?.();
    runtime?.ScrollTrigger?.refresh(true);
  });
}
