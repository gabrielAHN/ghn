import { AttributionControl, type GeoJSONSource, Map as MapLibre, setWorkerUrl, type VectorTileSource } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { PLACES } from "./places";

// Bundled, the library can no longer find its worker file by itself.
setWorkerUrl(workerUrl);

const STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const CITY_PITCH = 45;
const AIR_PITCH = 35;
const PLANE =
  "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";

type Point = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
/** Starts and stops gently. */
const ease = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
};

const vector = ([lon, lat]: Point) => [
  Math.cos(rad(lat)) * Math.cos(rad(lon)),
  Math.cos(rad(lat)) * Math.sin(rad(lon)),
  Math.sin(rad(lat)),
];
const angleBetween = (a: Point, b: Point) => {
  const [p, q] = [vector(a), vector(b)];
  return Math.acos(clamp(p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!, -1, 1));
};

/** The shortest way over the globe from a to b: where you are after a share t of it. */
function route(a: Point, b: Point) {
  const [p, q] = [vector(a), vector(b)];
  const angle = angleBetween(a, b);
  return (t: number): Point => {
    if (angle < 1e-6) return b;
    const [s, e] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    const [x, y, z] = [0, 1, 2].map((k) => s * p[k]! + e * q[k]!) as [number, number, number];
    return [deg(Math.atan2(y, x)), deg(Math.atan2(z, Math.hypot(x, y)))];
  };
}

/** The line flown up to t. Longitudes run on past 180 so it never wraps round the back of the map. */
function flown(at: (t: number) => Point, t = 1, steps = 96): Point[] {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const [lon, lat] = at((i / steps) * t);
    const last = points.at(-1)?.[0] ?? lon;
    points.push([lon + 360 * Math.round((last - lon) / 360), lat]);
  }
  return points;
}

const line = (coordinates: Point[]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates } });
const point = (coordinates: Point, properties: Record<string, unknown> = {}) => ({
  type: "Feature" as const,
  properties,
  geometry: { type: "Point" as const, coordinates },
});
const group = (features: ReturnType<typeof point>[]) => ({ type: "FeatureCollection" as const, features });
const stops = (active: number) => group(PLACES.map((p, i) => point(p.at, { i, name: p.name, active: i === active })));

/** Quieter than the stock map: clear land and sea, and only the names that help. */
function simplify(map: MapLibre) {
  for (const { id, type } of map.getStyle().layers) {
    if (/^(poi_|roadname_|housenumber|waterway_label|watername_|place_(hamlet|suburbs|villages|town|state|city_r6))/.test(id)) map.setLayoutProperty(id, "visibility", "none");
    else if (id === "background") map.setPaintProperty(id, "background-color", "#1b1d20");
    else if (type === "fill" && /^land/.test(id)) map.setPaintProperty(id, "fill-opacity", 0);
    else if (id === "water") map.setPaintProperty(id, "fill-color", "#0b1826");
  }
}

function planeImage() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const c = canvas.getContext("2d")!;
  c.scale(4, 4);
  c.fillStyle = "#fff";
  c.fill(new Path2D(PLANE));
  return c.getImageData(0, 0, 96, 96);
}

type View = { center: Point; zoom: number; pitch: number };

/** A flight from one view to another, for a map this many pixels wide. */
function flight(from: View, to: View, width: number) {
  const km = angleBetween(from.center, to.center) * 6371;
  const at = route(from.center, to.center);
  // High enough for the whole flight to fill most of the map.
  const height = Math.log2((width * 0.6 * 40_075) / (512 * km));
  const cruise = clamp(height, 1.4, Math.min(from.zoom, to.zoom));
  return {
    km,
    at,
    ms: clamp(3600 + km * 0.25, 3600, 6200),
    along: (t: number) => ease((t - 0.1) / 0.8),
    /** What the map shows after a share t of the time. */
    view(t: number): View {
      const air = t < 0.5 ? ease(t / 0.45) : 1 - ease((t - 0.55) / 0.45);
      const ground = t < 0.5 ? from : to;
      return { center: at(this.along(t)), zoom: mix(ground.zoom, cruise, air), pitch: mix(ground.pitch, AIR_PITCH, air) };
    },
  };
}

/** The map tiles around the middle of a view. */
function tilesIn({ center: [lon, lat], zoom }: View): string[] {
  const z = Math.floor(zoom);
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan(rad(lat))) / Math.PI) / 2) * n;
  const near = (v: number) => [Math.floor(v - 0.5), Math.floor(v + 0.5)];
  return near(x).flatMap((i) => near(y).filter((j) => j >= 0 && j < n).map((j) => `${z}/${((i % n) + n) % n}/${j}`));
}

export type PlaceMap = ReturnType<typeof placeMap>;

export function placeMap(el: HTMLElement, start: number, onPick: (i: number) => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let active = start;
  let stop: (() => void) | undefined;
  const view = (i: number): View => ({ center: PLACES[i]!.at, zoom: PLACES[i]!.zoom, pitch: CITY_PITCH });
  const map = new MapLibre({
    container: el,
    style: STYLE,
    ...view(start),
    attributionControl: false,
    // The page keeps scrolling past the map; zooming needs Ctrl or two fingers.
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
  });
  map.touchZoomRotate.disableRotation();
  // On a phone the button takes the bottom edge.
  map.addControl(new AttributionControl({ compact: false }), el.clientWidth < 640 ? "top-right" : "bottom-right");
  // Taking hold of the map ends the flight.
  for (const type of ["dragstart", "zoomstart"] as const) map.on(type, (e) => "originalEvent" in e && e.originalEvent && stop?.());

  const ready = new Promise<void>((done) => {
    map.on("load", () => {
      map.setProjection({ type: "globe" });
      simplify(map);
      map.setSky({ "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.6, 5, 0.4, 8, 0] });
      map.addImage("plane", planeImage(), { pixelRatio: 2.4 });
      map.addSource("trip", { type: "geojson", data: line(PLACES.slice(1).flatMap((p, i) => flown(route(PLACES[i]!.at, p.at)))) });
      map.addSource("flown", { type: "geojson", data: line([]) });
      map.addSource("stops", { type: "geojson", data: stops(active) });
      map.addSource("plane", { type: "geojson", data: group([]) });
      const round = { "line-join": "round", "line-cap": "round" } as const;
      map.addLayer({ id: "trip", type: "line", source: "trip", layout: round, paint: { "line-color": "#fff", "line-opacity": 0.35, "line-width": 1.5 } });
      map.addLayer({ id: "flown", type: "line", source: "flown", layout: round, paint: { "line-color": "#fff", "line-width": 2.5 } });
      map.addLayer({
        id: "halo",
        type: "circle",
        source: "stops",
        filter: ["get", "active"],
        paint: { "circle-radius": 16, "circle-color": "#fff", "circle-opacity": 0.2 },
      });
      map.addLayer({ id: "stops", type: "circle", source: "stops", paint: { "circle-radius": ["case", ["get", "active"], 6, 4.5], "circle-color": "#fff" } });
      map.addLayer({
        id: "names",
        type: "symbol",
        source: "stops",
        maxzoom: 7,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Montserrat SemiBold", "Open Sans Bold", "Noto Sans Regular", "Noto Sans CJK JP Regular"],
          "text-size": 13,
          "text-variable-anchor": ["left", "right", "top", "bottom"],
          "text-radial-offset": 1,
          "text-justify": "auto",
        },
        paint: { "text-color": "#fff", "text-halo-color": "#111", "text-halo-width": 1.2 },
      });
      map.addLayer({
        id: "plane",
        type: "symbol",
        source: "plane",
        layout: {
          "icon-image": "plane",
          "icon-rotate": ["get", "heading"],
          "icon-rotation-alignment": "map",
          "icon-pitch-alignment": "map",
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });
      map.on("click", "stops", (e) => onPick(Number(e.features![0]!.properties.i)));
      map.on("mouseenter", "stops", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "stops", () => (map.getCanvas().style.cursor = ""));
      done();
    });
  });
  const set = (id: string, data: Parameters<GeoJSONSource["setData"]>[0]) => map.getSource<GeoJSONSource>(id)?.setData(data);

  const asked = new Set<string>();
  /** Loads the map along a flight before it starts, so it doesn't pass over empty ground. */
  function prepare(from: View, to: View) {
    const template = map.getSource<VectorTileSource>("carto")?.tiles?.[0];
    if (!template) return Promise.resolve();
    const f = flight(from, to, el.clientWidth);
    const loads = Array.from({ length: 21 }, (_, k) => tilesIn(f.view(k / 20)))
      .flat()
      .filter((id) => !asked.has(id) && asked.add(id))
      .map((id) => {
        const [z, x, y] = id.split("/");
        return fetch(template.replace("{z}", z!).replace("{x}", x!).replace("{y}", y!)).then((r) => r.arrayBuffer());
      });
    // Never holds a flight up for long: a slow connection just sees tiles arrive on the way.
    return Promise.race([Promise.allSettled(loads), new Promise((r) => setTimeout(r, 1200))]);
  }

  /** Flies to a place: up, along the line behind the plane, and down. True once landed, false if interrupted. */
  async function go(i: number): Promise<boolean> {
    stop?.();
    active = i;
    let cancelled = false;
    stop = () => (cancelled = true);
    await ready;
    if (cancelled) return false;
    set("stops", stops(i));
    const to = view(i);
    const c = map.getCenter();
    const from: View = { center: [c.lng, c.lat], zoom: map.getZoom(), pitch: map.getPitch() };
    const f = flight(from, to, el.clientWidth);
    if (still.matches || f.km < 1) {
      map.jumpTo(to);
      return true;
    }
    await prepare(from, to);
    if (cancelled) return false;

    return new Promise((landed) => {
      let began = 0;
      const clear = () => set("plane", group([]));
      const frame = (now: number) => {
        if (cancelled) {
          clear();
          return landed(false);
        }
        began ||= now;
        const t = clamp((now - began) / f.ms);
        const along = f.along(t);
        const here = f.at(along);
        map.jumpTo(f.view(t));
        const [ahead, behind] = [f.at(Math.min(1, along + 0.002)), f.at(Math.max(0, along - 0.002))];
        const turn = (((ahead[0] - behind[0] + 540) % 360) - 180) * Math.cos(rad(here[1]));
        set("plane", group([point(here, { heading: deg(Math.atan2(turn, ahead[1] - behind[1])) })]));
        set("flown", line(flown(f.at, along)));
        if (t < 1) return void requestAnimationFrame(frame);
        clear();
        landed(true);
      };
      requestAnimationFrame(frame);
    });
  }

  return {
    go,
    ready,
    /** Gets the flight between two places ready ahead of time. */
    prepare: (a: number, b: number) => prepare(view(a), view(b)),
    stop: () => stop?.(),
    remove() {
      stop?.();
      map.remove();
    },
  };
}
