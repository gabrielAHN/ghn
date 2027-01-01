import { Link, Meta, Title } from "@solidjs/meta";
import { Bio } from "~/components/Bio";
import { Portrait } from "~/components/Portrait";
import { Project } from "~/components/Project";

const TITLE = "Gabriel Hidalgo: art, cities and tech";
const ABOUT = "Gabriel Hidalgo builds maps and tools for cities and transit, and works at CARTO.";

export default function Home() {
  return (
    <>
      <Title>{TITLE}</Title>
      <Meta name="description" content={ABOUT} />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://www.gabrielhn.com/" />
      <Meta property="og:title" content={TITLE} />
      <Meta property="og:description" content={ABOUT} />
      <Meta property="og:image" content="https://www.gabrielhn.com/media/share.png" />
      <Meta name="twitter:card" content="summary_large_image" />
      <Link rel="canonical" href="https://www.gabrielhn.com/" />

      <main>
        <div class="sign">
          <nav aria-label="On this page">
            <a href="#work">Work</a>
            <a href="#bio">Bio</a>
            <a href="#contact">Contact</a>
          </nav>
          <div class="who">
            <h1>Gabriel Hidalgo</h1>
            <p>Art 🧑‍🎨, Cities 🌇, and Tech 🦾</p>
          </div>
          <Portrait />
        </div>

        <section id="work" class="wrap">
          <h2>Work</h2>
          <div class="projects">
            <Project
              name="GTFS Viz"
              url="https://gtfs-viz-production-f1a4.up.railway.app/"
              image="gtfs-viz"
              size={[1200, 722]}
              more={{ label: "GTFS Viz code on GitHub", url: "https://github.com/gabrielAHN/gtfs-viz" }}
            >
              See, edit and export public transit feeds on a map. It all runs in your browser, so nothing is uploaded.
            </Project>
            <Project name="CitiesLover 💚" url="https://citieslover.com/" image="citieslover" size={[1200, 533]}>
              Urbanism news and urbanist jobs, for people who love cities.
            </Project>
          </div>

          <h2 class="minor">Small projects</h2>
          <ul class="small">
            <li>
              <h3><a href="https://github.com/gabrielAHN/transit-sonified">Transit Sonified 🎶</a></h3>
              <p>A day of subway and metro schedules in New York, Madrid, Tokyo and Hong Kong, played as music on a map.</p>
            </li>
            <li>
              <h3><a href="https://github.com/gabrielAHN/quota-viewer-ios">Quota Viewer 👀</a></h3>
              <p>A Mac menu-bar app that shows how much of your AI quota is left and when it resets.</p>
            </li>
            <li>
              <h3><a href="https://github.com/gabrielAHN/dogo-cam">Dogo Cam 📹</a></h3>
              <p>A Raspberry Pi camera for checking on a dog, with pan, tilt and the room’s temperature.</p>
            </li>
          </ul>
        </section>

        <section id="bio" class="wrap">
          <h2>Bio</h2>
          <Bio />
        </section>

        <section id="contact" class="wrap">
          <h2>Contact</h2>
          <ul class="contact">
            <li><a href="https://github.com/gabrielAHN">GitHub</a> <span>gabrielAHN</span></li>
            <li><a href="https://linkedin.com/in/gabriel-hidalgo-41742867">LinkedIn</a> <span>Gabriel Hidalgo</span></li>
            <li><a href="https://x.com/artdeco_tech">X</a> <span>@artdeco_tech</span></li>
          </ul>
        </section>
      </main>
    </>
  );
}
