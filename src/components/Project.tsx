import { createSignal, For, Show } from "solid-js";

/** A picture with its name on it, and links under it. Resting the mouse on the picture plays a short preview. */
export function Project(props: { name: string; url: string; image: string; size: [number, number]; links: [name: string, url: string][] }) {
  let video: HTMLVideoElement | undefined;
  const [wanted, setWanted] = createSignal(false);
  const [playing, setPlaying] = createSignal(false);
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setWanted(true);
    queueMicrotask(() => void video?.play().catch(() => {}));
  };
  return (
    <li>
      <a class="project" href={props.url} classList={{ playing: playing() }} onPointerEnter={enter} onPointerLeave={() => video?.pause()}>
        <img
          src={`/media/${props.image}.webp`}
          srcset={`/media/${props.image}-700.webp 700w, /media/${props.image}.webp 1200w`}
          sizes="(min-width: 640px) 360px, 100vw"
          width={props.size[0]}
          height={props.size[1]}
          alt=""
        />
        <Show when={wanted()}>
          <video
            ref={video}
            src={`/media/${props.image}.mp4`}
            loop
            muted
            playsinline
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        </Show>
        <span>{props.name}</span>
      </a>
      <ul class="links">
        <For each={props.links}>{([name, url]) => <li><a href={url}>{name}</a></li>}</For>
      </ul>
    </li>
  );
}
