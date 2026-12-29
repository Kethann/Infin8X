# Work and service pages

/work lists twelve projects, with five service routes under /services/. Each project opens /work/:slug. Content and captions live in src/content/workDetails.ts; layouts live in src/pages/WorkPage.tsx, src/pages/WorkDetail.tsx and src/styles/work-pages.css.

## Media provenance

- Website screenshots: captured from the original public Kaaya, Dolly, UC8, KA and ShotHut sites at 1280px desktop and 390px phone widths. Stored as compressed WebP in public/work/captures.
- Introductions: screenshot showcases and links to the original live projects. Embedded intro videos were removed at the owner’s request; replacement recordings will be prepared on another PC.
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

## Project page layout (December 2026)

Name, a one-line hook, a short summary and the main buttons come first, then a facts strip (what it is, what we did, where to find it). Screenshots open in a viewer over the page (`src/components/Lightbox.tsx`): arrows, arrow keys or a swipe to turn, Esc or a tap outside to close. The page ends with "Discuss a project", the previous and next projects with pictures, and related work.
