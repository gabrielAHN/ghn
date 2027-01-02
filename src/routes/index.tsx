import { Link, Meta, Title } from "@solidjs/meta";
import { Bio } from "~/components/Bio";
import { Contact } from "~/components/Contact";
import { Portrait } from "~/components/Portrait";
import { Project } from "~/components/Project";

const TITLE = "Gabriel Hidalgo: art, cities and tech";
const ABOUT = "Gabriel Hidalgo builds maps and tools for cities and transit. He lives in Tokyo and works at CARTO.";

export default function Home() {
  return (
    <>
      <Title>{TITLE}</Title>
      <Meta name="description" content={ABOUT} />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://www.gabrielhn.com/" />
      <Meta property="og:title" content={TITLE} />
      <Meta property="og:description" content={ABOUT} />
      <Meta property="og:image" content="https://www.gabrielhn.com/media/share-2.png" />
      <Meta name="twitter:card" content="summary_large_image" />
      <Link rel="canonical" href="https://www.gabrielhn.com/" />

      <main>
        <header>
          <Portrait />
          <h1>Gabriel Hidalgo</h1>
          <p>Art 🧑‍🎨, Cities 🌇, and Tech 🦾</p>
          <nav aria-label="On this page">
            <a href="#work">Work</a>
            <a href="#bio">Bio</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <section id="work">
          <h2>Work</h2>
          <ul class="projects">
            <Project
              name="GTFS Viz"
              url="https://gtfs-viz-production-f1a4.up.railway.app/"
              image="gtfs-viz"
              size={[1200, 722]}
              links={[
                ["Code", "https://github.com/gabrielAHN/gtfs-viz"],
                ["Docs", "https://gtfs-viz-production-f1a4.up.railway.app/docs/"],
                ["Command line", "https://github.com/gabrielAHN/gtfs-tools"],
                ["DuckDB extension", "https://duckdb.org/community_extensions/extensions/gtfs"],
              ]}
            />
            <Project
              name="CitiesLover 💚"
              url="https://citieslover.com/"
              image="citieslover"
              size={[1200, 533]}
              links={[
                ["Jobs", "https://citieslover.com/urbanism-jobs/table"],
                ["News", "https://citieslover.com/buzz/weekly"],
                ["Organizations", "https://citieslover.com/landscape"],
                ["For AI apps", "https://citieslover.com/ai"],
              ]}
            />
          </ul>
          <div class="small">
            <h3>Small projects</h3>
            <ul>
              <li><a href="https://github.com/gabrielAHN/transit-sonified">Transit Sonified 🎶</a></li>
              <li><a href="https://github.com/gabrielAHN/quota-viewer-ios">Quota Viewer 👀</a></li>
              <li><a href="https://github.com/gabrielAHN/dogo-cam">Dogo Cam 📹</a></li>
              <li><a href="https://github.com/gabrielAHN/nyc-bus-corridors-app">NYC Bus Lanes 🚌</a></li>
              <li><a href="https://github.com/gabrielAHN/waveshare-ai">Waveshare AI ⌚</a></li>
            </ul>
          </div>
        </section>

        <section id="bio">
          <h2>Bio</h2>
          <p class="resume">
            For the longer version 📜, see my <a href="/gabriel-hidalgo-resume.pdf">resume</a>
          </p>
          <Bio />
        </section>

        <section id="contact">
          <h2>Contact</h2>
          <Contact />
        </section>
      </main>
    </>
  );
}
