import { AttributionControl, type GeoJSONSource, Map as MapLibre, NavigationControl, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { PLACES } from "./places";

// Bundled, the library can no longer find its worker file by itself.
setWorkerUrl(workerUrl);

const INK = "#15171c";
const SIGN = "#ffdc2c";
const STYLE = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json";

type Point = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** The shortest way over the globe between two points, as a line of small steps. */
export function arc(a: Point, b: Point, steps = 64): Point[] {
  const v = ([lon, lat]: Point) => [
    Math.cos(rad(lat)) * Math.cos(rad(lon)),
    Math.cos(rad(lat)) * Math.sin(rad(lon)),
    Math.sin(rad(lat)),
  ];
  const [p, q] = [v(a), v(b)];
  const angle = Math.acos(Math.min(1, p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const [s, e] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    const [x, y, z] = [0, 1, 2].map((k) => s * p[k]! + e * q[k]!) as [number, number, number];
    return [deg(Math.atan2(y, x)), deg(Math.atan2(z, Math.hypot(x, y)))];
  });
}

const stops = (active: number) => ({
  type: "FeatureCollection" as const,
  features: PLACES.map((p, i) => ({
    type: "Feature" as const,
    properties: { i, active: i === active },
    geometry: { type: "Point" as const, coordinates: p.at },
  })),
});

export type PlaceMap = ReturnType<typeof placeMap>;

export function placeMap(el: HTMLElement, start: number, onPick: (i: number) => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 800px)");
  // On a wide screen the text sits over the left of the map, so the city is centred in what is left.
  const padding = () => (wide.matches ? { left: 400, top: 0, right: 0, bottom: 0 } : { left: 0, top: 0, right: 0, bottom: 0 });
  let active = start;
  const map = new MapLibre({
    container: el,
    style: STYLE,
    center: PLACES[start]!.at,
    zoom: PLACES[start]!.zoom,
    attributionControl: false,
    // The page keeps scrolling past the map; zooming needs Ctrl or two fingers.
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
  });
  map.setPadding(padding());
  map.addControl(new AttributionControl({ compact: !wide.matches }));
  map.addControl(new NavigationControl({ showCompass: false }), "top-right");
  map.on("load", () => {
    map.addSource("line", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: PLACES.slice(1).flatMap((p, i) => arc(PLACES[i]!.at, p.at)) },
      },
    });
    map.addSource("stops", { type: "geojson", data: stops(active) });
    map.addLayer({ id: "line", type: "line", source: "line", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": INK, "line-width": 5 } });
    map.addLayer({
      id: "stops",
      type: "circle",
      source: "stops",
      paint: {
        "circle-radius": ["case", ["get", "active"], 11, 7],
        "circle-color": ["case", ["get", "active"], SIGN, "#ffffff"],
        "circle-stroke-color": INK,
        "circle-stroke-width": 4,
      },
    });
    map.on("click", "stops", (e) => onPick(Number(e.features![0]!.properties.i)));
    map.on("mouseenter", "stops", () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", "stops", () => (map.getCanvas().style.cursor = ""));
  });
  return {
    go(i: number) {
      active = i;
      map.getSource<GeoJSONSource>("stops")?.setData(stops(i));
      const view = { center: PLACES[i]!.at, zoom: PLACES[i]!.zoom, padding: padding() };
      if (still.matches) map.jumpTo(view);
      else map.flyTo({ ...view, duration: 3500 });
    },
    remove: () => map.remove(),
  };
}
