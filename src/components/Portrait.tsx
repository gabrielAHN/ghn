import { createSignal, Show } from "solid-js";

/** Three clicks on the photo bring out Wulfz; one more sends him home. */
export function Portrait() {
  const [clicks, setClicks] = createSignal(0);
  return (
    <button type="button" class="portrait" aria-label="Photo of Gabriel" onClick={() => setClicks((n) => (n + 1) % 4)}>
      <Show
        when={clicks() === 3}
        fallback={<img src="/media/gabriel.webp" width="720" height="720" alt="" fetchpriority="high" />}
      >
        <video src="/media/wulfz.mp4" autoplay loop muted playsinline />
      </Show>
    </button>
  );
}
