import type { JSX } from "solid-js";

export type Place = {
  id: string;
  name: string;
  flag: string;
  when?: string;
  /** Longitude, latitude */
  at: [number, number];
  zoom: number;
  photo: string;
  alt: string;
  size: [number, number];
  text: () => JSX.Element;
};

/** In the order they happened: the line on the page and on the map runs the same way. */
export const PLACES: Place[] = [
  {
    id: "albania",
    name: "Albania",
    flag: "🇦🇱",
    at: [20.6789, 40.3378],
    zoom: 6.4,
    photo: "/media/albania.webp",
    alt: "A crowd outdoors with an Albanian flag held up above it",
    size: [960, 541],
    text: () => (
      <>
        <p>
          Right after college I joined the Peace Corps as an urban planner in the Albanian town of Ersekë. I worked on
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
    zoom: 10.2,
    photo: "/media/nyc-tlc.webp",
    alt: "New York’s streets drawn as bright lines on a black map",
    size: [960, 605],
    text: () => (
      <>
        <p>I worked in External Affairs at the NYC Taxi and Limousine Commission.</p>
        <p>
          I joined because Uber was changing the industry so quickly 🚕, and that is where my interest in tech, government
          and transportation started.
        </p>
        <p>
          It is also where I started to code, to understand how transportation was changing 🔬 and what tech was doing to
          it in real time 🤖.
        </p>
      </>
    ),
  },
  {
    id: "london",
    name: "London",
    flag: "🇬🇧",
    at: [-0.118, 51.509],
    zoom: 10.2,
    photo: "/media/uk.webp",
    alt: "A giant globe of the Earth hanging under a painted ceiling",
    size: [960, 719],
    text: () => (
      <>
        <p>
          I moved to London and joined <a href="https://citymapper.com/company">Citymapper</a> to make transport better for
          all.
        </p>
        <p>
          On the cities team I led the USA region 🧑‍💻, taking care of major cities like NYC, SF and LA. I also coded and
          improved our data systems, to handle every kind of dataset we met across the world 🌎.
        </p>
      </>
    ),
  },
  {
    id: "hong-kong",
    name: "Hong Kong",
    flag: "🇭🇰",
    when: "Now",
    at: [114.1694, 22.3193],
    zoom: 10.2,
    photo: "/media/hong-kong.webp",
    alt: "Hong Kong’s towers and harbour seen from above on a cloudy day",
    size: [960, 649],
    text: () => (
      <>
        <p>
          I work at <a href="https://carto.com/">CARTO</a>, helping users build spatial solutions.
        </p>
        <p>
          I help us expand across Asia 🌏, using cloud services ☁️ to build applications and SQL to analyse spatial data.
        </p>
        <p>
          Hear about my{" "}
          <a href="https://datastackshow.com/podcast/a-primer-on-spatial-data-with-gabriel-hidalgo-of-carto/">
            CARTO journey
          </a>{" "}
          🥾, or if you’re around Hong Kong, feel free to reach out.
        </p>
      </>
    ),
  },
];
