import { FlyToInterpolator } from "@deck.gl/core";
import { AttributionControl, type ExpressionSpecification, type GeoJSONSource, Map as MapLibre, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { PLACES } from "./places";

// Bundled, the library can no longer find its worker file by itself.
setWorkerUrl(workerUrl);

const STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const CITY_PITCH = 45;
const FLIGHT_MS = 5000;

type Point = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
/** Starts and stops gently. */
const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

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

/** The line along a route. Longitudes run on past 180 so it never wraps round the back of the map. */
function path(at: (t: number) => Point, steps = 96): Point[] {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const [lon, lat] = at(i / steps);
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
    if (/^(poi_|roadname_|housenumber|waterway_label|watername_|place_(hamlet|suburbs|villages|state|city_r6))/.test(id)) map.setLayoutProperty(id, "visibility", "none");
    else if (id === "background") map.setPaintProperty(id, "background-color", "#1b1d20");
    else if (type === "fill" && /^land/.test(id)) map.setPaintProperty(id, "fill-opacity", 0);
    else if (id === "water") map.setPaintProperty(id, "fill-color", "#0b1826");
    else if (/^place_(town|city)/.test(id) && !id.includes("dot")) {
      // Under the marker, not behind it.
      map.setLayoutProperty(id, "text-anchor", "top");
      map.setLayoutProperty(id, "text-offset", [0, 0.8]);
    }
  }
}

type View = { center: Point; zoom: number; pitch: number };
const fly = new FlyToInterpolator();

/** deck.gl's fly-to between two views: up, across and down. Gives the view after a share t of it. */
function flight(from: View, to: View, { clientWidth: width, clientHeight: height }: HTMLElement) {
  const props = ({ center: [longitude, latitude], zoom, pitch }: View) => ({ width, height, longitude, latitude, zoom, pitch });
  const [a, b] = [props(from), props(to)];
  return (t: number): View => {
    const v = fly.interpolateProps(a, b, ease(t)) as ReturnType<typeof props>;
    return { center: [v.longitude, v.latitude], zoom: v.zoom, pitch: v.pitch };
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
      // Small towns help around Ersekë and only clutter a city.
      map.setLayerZoomRange("place_town", 8, 10);
      const home = (yes: number | string, no: number | string) => ["case", ["in", "Ersek", ["coalesce", ["get", "name"], ""]], yes, no] as unknown as ExpressionSpecification;
      map.setLayoutProperty("place_town", "text-size", home(18, 11));
      map.setPaintProperty("place_town", "text-color", home("#fff", "#8a8a8a"));
      map.setSky({ "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.6, 5, 0.4, 8, 0] });
      map.addSource("trip", { type: "geojson", data: line(PLACES.slice(1).flatMap((p, i) => path(route(PLACES[i]!.at, p.at)))) });
      map.addSource("stops", { type: "geojson", data: stops(active) });
      const round = { "line-join": "round", "line-cap": "round" } as const;
      map.addLayer({ id: "trip", type: "line", source: "trip", layout: round, paint: { "line-color": "#fff", "line-opacity": 0.35, "line-width": 1.5 } });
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
        // Closer in, the map has its own city names.
        maxzoom: 4,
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
      map.on("click", "stops", (e) => onPick(Number(e.features![0]!.properties.i)));
      map.on("mouseenter", "stops", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "stops", () => (map.getCanvas().style.cursor = ""));
      done();
    });
  });
  const asked = new Set<string>();
  /** Loads the map along a flight before it starts, so it doesn't pass over empty ground. */
  function prepare(from: View, to: View) {
    const template = Object.values(map.getStyle()?.sources ?? {}).flatMap((s) => (s.type === "vector" ? (s.tiles ?? []) : []))[0];
    if (!template) return Promise.resolve();
    const at = flight(from, to, el);
    const loads = Array.from({ length: 31 }, (_, k) => tilesIn(at(k / 30)))
      .flat()
      .filter((id) => !asked.has(id) && asked.add(id))
      .map((id) => {
        const [z, x, y] = id.split("/");
        return fetch(template.replace("{z}", z!).replace("{x}", x!).replace("{y}", y!)).then((r) => r.arrayBuffer());
      });
    // Never holds a flight up for long: a slow connection just sees tiles arrive on the way.
    return Promise.race([Promise.allSettled(loads), new Promise((r) => setTimeout(r, 1200))]);
  }

  /** Flies to a place. True once landed, false if interrupted. */
  async function go(i: number): Promise<boolean> {
    stop?.();
    active = i;
    let cancelled = false;
    stop = () => (cancelled = true);
    await ready;
    if (cancelled) return false;
    map.getSource<GeoJSONSource>("stops")?.setData(stops(i));
    const to = view(i);
    const c = map.getCenter();
    const from: View = { center: [c.lng, c.lat], zoom: map.getZoom(), pitch: map.getPitch() };
    if (still.matches || angleBetween(from.center, to.center) * 6371 < 1) {
      map.jumpTo(to);
      return true;
    }
    await prepare(from, to);
    if (cancelled) return false;

    const at = flight(from, to, el);
    return new Promise((landed) => {
      let began = 0;
      const frame = (now: number) => {
        if (cancelled) return landed(false);
        began ||= now;
        const t = clamp((now - began) / FLIGHT_MS);
        map.jumpTo(at(t));
        if (t < 1) requestAnimationFrame(frame);
        else landed(true);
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
