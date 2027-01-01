/** Visitor stats in PostHog, only on the real domain so test copies are never counted. */
export async function startStats() {
  const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
  const host = import.meta.env.VITE_POSTHOG_HOST as string | undefined;
  if (!key || !host || !/(^|\.)gabrielhn\.com$/.test(location.hostname)) return;
  const { default: posthog } = await import("posthog-js");
  posthog.init(key, { api_host: host, capture_pageview: true });
}
