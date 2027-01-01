import { createSignal, type JSX, Show } from "solid-js";

export function Project(props: {
  name: string;
  url: string;
  image: string;
  size: [number, number];
  children: JSX.Element;
  more?: { label: string; url: string };
}) {
  let video: HTMLVideoElement | undefined;
  const [wanted, setWanted] = createSignal(false);
  const [playing, setPlaying] = createSignal(false);
  const play = () => {
    setWanted(true);
    queueMicrotask(() => void video?.play().catch(() => {}));
  };
  const stop = () => video?.pause();
  // A mouse resting on the picture plays it; touch and keyboard use the button.
  const hover = (e: PointerEvent) =>
    e.pointerType === "mouse" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <article class="project">
      <div class="screen" onPointerEnter={(e) => hover(e) && play()} onPointerLeave={(e) => hover(e) && stop()}>
        <img
          src={`/media/${props.image}.webp`}
          srcset={`/media/${props.image}-700.webp 700w, /media/${props.image}.webp 1200w`}
          sizes="(min-width: 800px) 560px, 100vw"
          width={props.size[0]}
          height={props.size[1]}
          alt=""
          loading="lazy"
        />
        <Show when={wanted()}>
          <video
            ref={video}
            src={`/media/${props.image}.mp4`}
            classList={{ on: playing() }}
            loop
            muted
            playsinline
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        </Show>
        <button
          type="button"
          class="play"
          aria-label={`${playing() ? "Pause" : "Play"} the ${props.name} preview`}
          onClick={() => (playing() ? stop() : play())}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d={playing() ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2v12l10-6z"} fill="currentColor" />
          </svg>
        </button>
      </div>
      <h3>
        <a href={props.url}>{props.name}</a>
      </h3>
      <p>{props.children}</p>
      <Show when={props.more}>{(m) => <p><a href={m().url}>{m().label}</a></p>}</Show>
    </article>
  );
}
