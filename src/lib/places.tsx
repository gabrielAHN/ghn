import type { JSX } from "solid-js";

export type Place = {
  id: string;
  name: string;
  flag: string;
  /** Longitude, latitude */
  at: [number, number];
  zoom: number;
  text: () => JSX.Element;
};

/** In the order they happened: the line on the page and on the map runs the same way. */
export const PLACES: Place[] = [
  {
    id: "albania",
    name: "Albania",
    flag: "🇦🇱",
    at: [20.6789, 40.3378],
    zoom: 9.2,
    text: () => (
      <>
        <p>
          Right after college I joined the{" "}
          <a href="https://www.peacecorps.gov/albania-and-montenegro/">Peace Corps</a> as an urban planner in the Albanian
          town of <a href="https://en.wikipedia.org/wiki/Ersek%C3%AB">Ersekë</a>. I worked on
          large planning projects for the town I lived in 🏠.
        </p>
        <p>
          Planning in another country and another language taught me how much building relationships 🤝 matters when you
          help a community improve and develop 👷‍♂️.
        </p>
      </>
    ),
  },
  {
    id: "nyc",
    name: "NYC",
    flag: "🗽",
    at: [-73.985, 40.735],
    zoom: 11,
    text: () => (
      <>
        <p>
          I worked in External Affairs at the NYC{" "}
          <a href="https://www.nyc.gov/site/tlc/index.page">Taxi and Limousine Commission</a>.
        </p>
        <p>
          I joined because Uber was changing the industry so quickly 🚕, and that is where my interest in tech, government
          and transportation started.
        </p>
        <p>
          It is also where I <a href="https://github.com/gabrielAHN/DOT-Survey-Analysis">started to code</a>, to understand
          how <a href="https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page">transportation was changing</a> 🔬 and
          what tech was doing to it in real time 🤖.
        </p>
      </>
    ),
  },
  {
    id: "london",
    name: "London",
    flag: "🇬🇧",
    at: [-0.118, 51.509],
    zoom: 11,
    text: () => (
      <>
        <p>
          I moved to London and joined <a href="https://citymapper.com/company">Citymapper</a> to make transport better for
          all.
        </p>
        <p>
          On the cities team I led the USA region 🧑‍💻, taking care of major cities like{" "}
          <a href="https://citymapper.com/nyc">NYC</a>, <a href="https://citymapper.com/sfbayarea">SF</a> and{" "}
          <a href="https://citymapper.com/la">LA</a>. I also coded and improved our data systems, to handle every kind of
          dataset we met <a href="https://citymapper.com/cities">across the world</a> 🌎.
        </p>
      </>
    ),
  },
  {
    id: "hong-kong",
    name: "Hong Kong",
    flag: "🇭🇰",
    at: [114.1694, 22.3193],
    zoom: 11,
    text: () => (
      <>
        <p>
          I worked in Hong Kong for <a href="https://carto.com/">CARTO</a>, helping it expand across Asia 🌏.
        </p>
        <p>
          I used cloud services ☁️ to build applications and{" "}
          <a href="https://docs.carto.com/data-and-analysis/analytics-toolbox-overview">SQL to analyse spatial data</a>.
        </p>
      </>
    ),
  },
  {
    id: "tokyo",
    name: "Tokyo",
    flag: "🇯🇵",
    at: [139.7454, 35.6586],
    zoom: 11,
    text: () => (
      <>
        <p>
          Now I live in Tokyo and work at <a href="https://carto.com/">CARTO</a>, helping users across Asia build{" "}
          <a href="https://carto.com/solutions/">spatial solutions</a> 🌏.
        </p>
        <p>
          Hear about my{" "}
          <a href="https://datastackshow.com/podcast/a-primer-on-spatial-data-with-gabriel-hidalgo-of-carto/">
            CARTO journey
          </a>{" "}
          🥾, or if you’re around Tokyo, feel free to{" "}
          <a href="https://linkedin.com/in/gabriel-hidalgo-41742867">reach out</a>.
        </p>
      </>
    ),
  },
];
