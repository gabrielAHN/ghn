import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import type { PlaceMap } from "~/lib/map";
import { PLACES } from "~/lib/places";

const LAST = PLACES.length - 1;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A globe with the places I have lived. Picking one flies there. */
export function Bio() {
  const [at, setAt] = createSignal(LAST);
  const [touring, setTouring] = createSignal(false);
  const [ready, setReady] = createSignal(false);
  const tabs: HTMLButtonElement[] = [];
  let box!: HTMLDivElement;
  let map: PlaceMap | undefined;
  let tour = 0;

  const fly = (i: number) => {
    setAt(i);
    return map?.go(i);
  };
  const end = () => {
    tour++;
    setTouring(false);
  };
  const pick = (i: number) => {
    end();
    void fly(i);
  };
  /** Every move in order, from the first place to where I am now. */
  const flyAll = async () => {
    const mine = ++tour;
    setTouring(true);
    for (let i = 0; i <= LAST; i++) {
      const landed = await fly(i);
      if (mine !== tour) return;
      if (!landed) break;
      if (i < LAST) {
        void map?.prepare(i, i + 1);
        await wait(1800);
      }
      if (mine !== tour) return;
    }
    end();
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: Math.min(at() + 1, LAST), ArrowLeft: Math.max(at() - 1, 0), Home: 0, End: LAST }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    tabs[to]!.focus();
  };

  onMount(() => {
    let gone = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Starts one stop back, so the first thing the map shows is the latest move.
    const start = still ? LAST : LAST - 1;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e!.isIntersecting) return;
        seen.disconnect();
        if (at() === LAST && !touring()) void map?.go(LAST);
      },
      { threshold: 0.6 },
    );
    // The map library is the heaviest thing here, so it waits until the map is nearly in view.
    const near = new IntersectionObserver(
      async ([e]) => {
        if (!e!.isIntersecting) return;
        near.disconnect();
        const { placeMap } = await import("~/lib/map");
        if (gone) return;
        map = placeMap(box, start, pick);
        await map.ready;
        if (gone) return;
        setReady(true);
        if (at() !== LAST) void map.go(at());
        else if (!still) {
          void map.prepare(start, LAST);
          seen.observe(box);
        }
      },
      { rootMargin: "500px" },
    );
    near.observe(box);
    onCleanup(() => {
      gone = true;
      tour++;
      near.disconnect();
      seen.disconnect();
      map?.remove();
    });
  });

  return (
    <div class="bio">
      <div class="globe">
        <div class="map" ref={box} />
        <Show when={ready()}>
          <button
            type="button"
            class="tour"
            onClick={() => {
              if (!touring()) return void flyAll();
              end();
              map?.stop();
            }}
          >
            {touring() ? "Stop" : "Fly the whole trip"}
          </button>
        </Show>
      </div>
      <div class="stops" role="tablist" aria-label="Places I have lived and worked, in order" onKeyDown={onKey}>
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
              onClick={() => pick(i())}
            >
              <span>{p.flag}</span> {p.name}
            </button>
          )}
        </For>
      </div>
      <For each={PLACES}>
        {(p, i) => (
          <div class="place" role="tabpanel" id={`place-${p.id}`} aria-labelledby={`stop-${p.id}`} hidden={at() !== i()}>
            {p.text()}
          </div>
        )}
      </For>
    </div>
  );
}
