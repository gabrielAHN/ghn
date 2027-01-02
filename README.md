# gabrielhn.com

Gabriel Hidalgo's site: one page, built with [SolidStart](https://start.solidjs.com/) and written out as plain files.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # writes the site to .output/public
```

## Where things are

- `src/routes/index.tsx`: the page and its text
- `src/lib/places.tsx`: the places in the bio (text and map position). The last one is where the page opens.
- `src/lib/map.ts`: the globe and the flights between the places
- `src/app.css`: all styling
- `public/media`: photos and preview videos
- `public/gabriel-hidalgo-resume.pdf`: the public resume, without address, email or phone

## Hosting

Railway serves `.output/public` as a static website, and Cloudflare handles the domain. To publish, run `railway up` from this folder.

Visitor stats need `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST` at build time, and only run on gabrielhn.com.
