# Work and service pages

/work lists eleven projects, with five service routes under /services/. Each project opens /work/:slug. Content and captions live in src/content/workDetails.ts; layouts live in src/pages/WorkPage.tsx, src/pages/WorkDetail.tsx and src/styles/work-pages.css.

## Media provenance

- Website screenshots: captured from the original public Kaaya, Dolly, UC8 and KA sites at 1280px desktop and 390px phone widths. Stored as compressed WebP in public/work/captures.
- Introductions: WebM recordings captured from those public sites. The four intro showcases are edited to approximately 9–11 seconds: loading pauses are removed, each sequence uses a consistent speed, and missing intermediate motion is reconstructed into a 60 fps MP4 at 800 × 500. Kaaya retains the doors, finished logo and menu transition; Dolly and KA now include the completed identity rather than stopping midway. Captions identify these as edited captures. Players use native controls, posters and preload="none"; they do not autoplay.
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

Intro repair (December 2026): the earlier 30 fps, piecewise speed/blend export is superseded. Run `FFMPEG=/path/to/ffmpeg python3 scripts/edit-intros.py /path/to/original-captures` with the four original WebM captures. UC8 must use the take containing the central UC8 logo between the lens and homepage; an earlier take skipped that stage. An optional final project name rebuilds only that clip. Extract one uninterrupted interval per project, remove near-duplicate frames while preserving timestamps and keeping periodic anchor frames through logo holds, use a constant retiming factor for each clip, then reconstruct intermediate frames with bidirectional optical flow (adaptive overlapped block motion compensation). Export 800 × 500 H.264 MP4 at a constant 60 fps, with fast-start metadata. This avoids speed changes at segment joins and uses a broadly hardware-decoded format. Interpolation is a showcase edit, not an original 60 fps recording. Browser regression checks sample decoded playback callbacks and decoder frame drops as well as duration and seeking.
