import { createSignal, For, onCleanup, onMount } from "solid-js";
import { PLACES } from "~/lib/places";
import type { PlaceMap } from "~/lib/map";

/** One line, four stops. Picking a stop flies the map along the line to it. */
export function Bio() {
  const [at, setAt] = createSignal(PLACES.length - 1);
  const tabs: HTMLButtonElement[] = [];
  let box!: HTMLDivElement;
  let map: PlaceMap | undefined;

  const go = (i: number) => {
    setAt(i);
    map?.go(i);
  };
  const onKey = (e: KeyboardEvent) => {
    const last = PLACES.length - 1;
    const to = { ArrowRight: Math.min(at() + 1, last), ArrowLeft: Math.max(at() - 1, 0), Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
    tabs[to]!.focus();
  };

  onMount(() => {
    // The map library is the heaviest thing here, so it waits until the map is nearly in view.
    let gone = false;
    const near = new IntersectionObserver(
      async ([e]) => {
        if (!e!.isIntersecting) return;
        near.disconnect();
        const { placeMap } = await import("~/lib/map");
        if (!gone) map = placeMap(box, at(), go);
      },
      { rootMargin: "500px" },
    );
    near.observe(box);
    onCleanup(() => {
      gone = true;
      near.disconnect();
      map?.remove();
    });
  });

  return (
    <div class="bio">
      <div class="line" role="tablist" aria-label="Places I have lived and worked, in order" onKeyDown={onKey}>
        <For each={PLACES}>
          {(p, i) => (
            <button
              ref={(el) => (tabs[i()] = el)}
              type="button"
              role="tab"
              id={`stop-${p.id}`}
              aria-controls={`place-${p.id}`}
              aria-selected={at() === i()}
              tabindex={at() === i() ? 0 : -1}
              onClick={() => go(i())}
            >
              <span class="stop" />
              <span class="name">
                {p.name} <span class="flag">{p.flag}</span>
              </span>
              {p.when && <span class="when">{p.when}</span>}
            </button>
          )}
        </For>
      </div>
      <div class="stage">
        <div class="map" ref={box} />
        <div class="places">
          <For each={PLACES}>
            {(p, i) => (
              <section
                class="place"
                role="tabpanel"
                id={`place-${p.id}`}
                aria-labelledby={`stop-${p.id}`}
                classList={{ on: at() === i() }}
              >
                <img src={p.photo} width={p.size[0]} height={p.size[1]} alt={p.alt} loading="lazy" />
                <div>
                  <h3>
                    {p.name} {p.flag}
                  </h3>
                  {p.text()}
                </div>
              </section>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
