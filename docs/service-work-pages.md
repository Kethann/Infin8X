# Work and service pages

/work lists eleven projects, with five service routes under /services/. Each project opens /work/:slug. Content and captions live in src/content/workDetails.ts; layouts live in src/pages/WorkPage.tsx, src/pages/WorkDetail.tsx and src/styles/work-pages.css.

## Media provenance

- Website screenshots: captured from the original public Kaaya, Dolly, UC8 and KA sites at 1280px desktop and 390px phone widths. Stored as compressed WebP in public/work/captures.
- Introductions: WebM recordings captured from those public sites. The four intro showcases are edited to approximately 8–10 seconds: loading pauses are removed, slow sections are accelerated with per-section timing, and frames are blended to 30 fps at 960 × 600. Kaaya retains the doors, finished logo and menu transition; Dolly and KA now include the completed identity rather than stopping midway. Captions identify these as edited captures. Players use native controls, posters and preload="none"; they do not autoplay.
- Panda: original KA portfolio and actual assistant welcome interface. Capture did not submit a chat message or verify backend answers.
- OnSite: screenshots from the original Android app's built-in Demo, running in a read-only emulator. Worker records are sample data. Stored sample timestamps appear as offline; map tiles did not load. Captions explain these limits.
- Kaaya staff: the owner explicitly authorised a sample. scripts/work-demo/StaffPortal.tsx uses the original local Kaaya staff component, replacing Next dependencies and API transport. Original staff CSS and colour tokens are retained; standalone base styles supply utilities. Orders, dishes, people and loyalty values are fictional. A visible sample banner appears in the demo, screenshots and recording.

## Interactive sample

/work/demo/index.html opens the sample staff interface. The project page links to it and includes Orders, Menu, People, Loyalty and phone views. Sample changes are in memory and reset on refresh. No live staff credentials, café API requests or remote writes are used.

Run node scripts/build-work-demo.mjs after changing the sample sources. npm run build also regenerates standalone assets. The demo bundle loads only when opening the sample.

## Interaction fixes

Route dissolves accept the latest click instead of discarding input while busy. Desktop navigation has stable labelled targets. Small phones use the menu sheet with full-sized targets. Same-page section links use the shared anchor handler; cross-page section jumps wait for Home's complete layout and refresh Lenis limits before scrolling. Reading text supports native selection.

## Validation

Run npm run build, then start the local server and run npm run check:work.

Browser regression checks cover 390 / 768 / 1440px layouts, rapid service switching, phone menu closure, project images and recordings, project-to-Contact navigation, and sample payment/menu/reset behaviour. Screenshots were visually reviewed. The app retains its existing Three.js bundle-size warning.

Intro editing (December 2026): Kaaya uses capture seconds 1–6 at 5×, 6–18 at 2.5×, 18–23 at 2×, 23–25.7 at 2×. Dolly uses the full original capture, seconds 62–105 at 8×, 105–125 at 15×, 125–143 at 9×. KA uses the full original, seconds 11–24 at 4×, 24–38 at 3.5×, 38–46 at 5×. UC8 uses seconds 6–18 at 2.5×, 18–22 at 2×, 22–24.8 at 2×. Each segment is trimmed and retimed, concatenated, then blended to 30 fps and encoded as VP9 WebM. Source loading delays were capture artefacts, so the showcase pacing does not represent live website timing.
