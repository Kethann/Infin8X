import type { CSSProperties } from 'react';

export type WorkDetail = {
  slug: string; name: string; summary: string; cover?: string; url?: string;
  services: string[]; type: string; media?: { src: string; label: string; caption: string; mobile?: boolean }[]; recording?: string; demoUrl?: string; sample?: boolean; sections: { title: string; text: string }[];
};
export const serviceCopy: Record<string, { title: string; intro: string }> = {
  websites: { title: 'Websites & web apps', intro: 'Five different identities, built for the web. Explore the purpose, design and experience behind each project.' },
  apps: { title: 'Apps & software', intro: 'Software built around daily tasks. See how OnSite separates the owner’s controls from the worker’s attendance experience.' },
  dashboards: { title: 'Dashboards', intro: 'What people can see, change and manage. A closer look at the staff controls in Kaaya and the owner tools in OnSite.' },
  'ai-automation': { title: 'AI & automation', intro: 'Our panda chatbot brings a character into the assistant experience, with animation as part of its personality.' },
  'motion-branding': { title: 'Motion & branding', intro: 'Logo design and opening animations for KA, Dolly, Kaaya Café and UC8. Each introduction belongs to its own brand.' },
};
export const workDetails: WorkDetail[] = [
  { slug:'kaaya-cafe', name:'Kaaya Café', type:'Website & ordering', services:['websites','apps'], cover:'/work/kaaya.webp', url:'https://kaayacafe.pages.dev/', summary:'A café identity carried into a mobile menu, ordering experience and staff workflow.', sections:[
    {title:'The customer experience', text:'Customers browse food and drinks, inspect a dish, customise their selection and add it to the cart. Table QR links associate the visit with a table; a direct visit opens the takeaway menu.'},
    {title:'From cart to order', text:'Checkout leads into an order tracking page. The customer experience connects to the staff portal so the team can move orders through preparation and completion.'},
    {title:'Identity in motion', text:'The Kaaya logo and intro animation introduce the café before the menu. The visual identity continues through the typography, dish presentation and ordering interface.'}] },
  { slug:'dolly-design-studio', name:'Dolly Design Studio', type:'Agency portfolio', services:['websites'], cover:'/work/dolly.webp', url:'https://dollydstudio.pages.dev/', summary:'A cinematic portfolio that introduces the studio through its creative work.', sections:[
    {title:'The purpose',text:'Give Dolly Design Studio a dedicated place to introduce the agency and present its portfolio.'},
    {title:'The visual language',text:'A book-cover opening, gold marquee lettering, maroon colour and drifting stars establish a film-inspired identity.'},
    {title:'The opening',text:'The logo introduction sets the tone before visitors move into the studio’s work. Open the original site to see the animation in context.'}] },
  { slug:'unicre8', name:'UC8', type:'Agency website', services:['websites'], cover:'/work/uc8.webp', url:'https://uc8.vercel.app/', summary:'One home for UniCre8’s marketing services, creative work and brand introduction.', sections:[
    {title:'The agency',text:'The website presents a digital marketing agency working across shoots, edits, design and web.'},
    {title:'Exploring the work',text:'A filterable project table helps visitors browse the agency’s client projects and understand its range.'},
    {title:'Brand and motion',text:'The UC8 introduction and logo treatment form part of the website’s opening experience.'}] },
  { slug:'ka', name:'KA', type:'Creative portfolio', services:['websites'], cover:'/work/kethan.webp', url:'https://kethan.pages.dev/', summary:'Kethan’s design and development work in one creative portfolio.', sections:[
    {title:'The portfolio',text:'Graphic design, UI/UX and full-stack applications share one home, alongside film publicity and brand work.'},
    {title:'The introduction',text:'The site opens on the KA mark with a crystal-like lighting treatment. The logo animation introduces the portfolio’s visual direction.'},
    {title:'The panda assistant',text:'The KA project includes the panda chatbot and its character animations. Explore the assistant through its dedicated AI & automation project page.'}] },
  { slug:'shothut', name:'ShotHut', type:'Photo studio platform', services:['websites'], cover:'/work/shothut.webp', url:'https://shothut.pages.dev/', summary:'Live photo galleries, selfie search and printed albums that play video, all under a studio’s own name.', sections:[
    {title:'Made for photo studios',text:'ShotHut opens with a sample celebration: photos arrive in a live gallery, a selfie finds the guest’s own pictures, and those become their gallery. Visitors can step through it or play the whole story.'},
    {title:'From a scan to a gallery',text:'Photos go from the camera to the guests’ gallery during the event. Guests scan a QR code and it opens in the browser, with no app to install. One selfie finds their photos, and the selfie isn’t stored. The studio’s logo, colours and name stay on the gallery.'},
    {title:'Albums that play',text:'Point a phone at a printed photo in a ShotHut album and its video plays on the page. The site has its own Scan page for this.'}] },
  { slug:'on-site', name:'OnSite', type:'Android app', services:['apps','dashboards'], cover:'/apps/on-site.svg', summary:'A two-role Android app for construction and field workforce attendance.', sections:[
    {title:'Who uses it',text:'Owners use the supervisor dashboard. Workers use a separate, restricted attendance tracker. Keeping the roles separate gives each person the controls relevant to their job.'},
    {title:'The owner dashboard',text:'The owner interface brings site attendance and worker status into a supervisor view. A demo dashboard is available inside the app for exploring the interface with sample data.'},
    {title:'The worker experience',text:'Background location tracking and geofence calculations support site attendance. Sampling adapts on low battery, with a heartbeat mechanism for background operation.'},
    {title:'What it is built with',text:'Kotlin and Jetpack Compose with Material 3, MVVM, Room and WorkManager. Firebase supports authentication and data; MapLibre and OpenStreetMap support maps.'}] },
  { slug:'kaaya-dashboard', name:'Kaaya staff dashboard', type:'Operations dashboard', services:['dashboards'], summary:'The staff side of Kaaya: a practical place to manage service and the café menu.', sections:[
    {title:'Orders',text:'Staff review incoming orders and move them through the service workflow: confirm counter payment, accept an order, prepare it and mark it ready or complete.'},
    {title:'Menu controls',text:'A dedicated menu tab gives the team access to the café’s items and categories, alongside the separate live orders view.'},
    {title:'Team & permissions',text:'The team tab is restricted to the owner. Staff access depends on role, so the kitchen and owner do not receive the same controls.'},
    {title:'Loyalty',text:'The portal includes a loyalty view for eligible staff roles. Kitchen accounts do not receive that tab.'}] },
  { slug:'panda-assistant', name:'KA panda assistant', type:'AI chatbot & character animation', services:['ai-automation'], url:'https://kethan.pages.dev/', summary:'The panda chatbot and character animations we made for the KA project.', sections:[
    {title:'The assistant',text:'A chat interface gives the assistant a conversational home, with the panda as its recognisable character.'},
    {title:'The character',text:'Panda animation is part of the experience, giving the assistant a visual personality alongside the conversation.'},
    {title:'The work',text:'The KA project combines the chatbot interface with character animation. Open the original KA portfolio to explore the assistant in its project context.'}] },
];
const brands = workDetails.filter(p => ['ka','dolly-design-studio','kaaya-cafe','unicre8'].includes(p.slug));
for (const p of brands) workDetails.push({ slug:`${p.slug}-intro`, name:`${p.name} — logo & intro`, type:'Motion & branding', services:['motion-branding'], cover:p.cover, url:p.url, summary:`The logo and opening animation we made for ${p.name}.`, sections:[
  {title:'The identity',text:p.sections.find(s => /visual language|introduction|Identity in motion|Brand and motion/.test(s.title))?.text ?? p.summary},
  {title:'The introduction',text:`The ${p.name} logo is the starting point for its opening animation. The sequence introduces the identity before visitors explore the website.`},
  {title:'See the original animation',text:'Watch the captured original introduction and compare its opening frame with the finished website.'},
] });
export const workCopy = { title:'The work, in detail.', intro:'Explore the websites, software, dashboards and animations we’ve made. Choose a service, then open a project to see what it consists of.', all:'All work', view:'Explore project', back:'← All work', contact:'Discuss a project', original:'Open original project ↗', next:'Next project →', related:'More from this service', unavailable:'Project not found', empty:'More project details are being prepared.', visual:'Website preview', logo:'App identity', overview:'Inside the project', missingMedia:'Project overview · original media to follow', home:'Home', services:'Services', explore:'Explore the work', notFoundService:'Service not found', identity:'INFIN8X / PROJECT', introduction:'Watch the original introduction', closeIntroduction:'Close preview', introHint:'The original website opens below. Its introduction follows the project’s own playback behaviour.', openFull:'Open full project ↗' };

/** Use the same spectrum as Home, navigation and the shared light field. */
const serviceAccents: Record<string, string> = {
  websites: 'blue', apps: 'magenta', dashboards: 'yellow',
  'ai-automation': 'violet', 'motion-branding': 'red',
};
export function workTheme(service?: string): CSSProperties {
  return { '--section-accent': `var(--s-${serviceAccents[service ?? ''] ?? 'magenta'})` } as CSSProperties;
}

// Screens captured directly from the original public projects, December 2026.
const captureIds: Record<string, string> = { 'kaaya-cafe': 'kaaya', 'dolly-design-studio': 'dolly', unicre8: 'uc8', ka: 'ka', shothut: 'shothut' };
for (const project of workDetails) {
  const base = project.slug.replace(/-intro$/, '');
  const id = captureIds[base];
  if (!id) continue;
  const motion = project.services.includes('motion-branding');
  project.cover = `/work/captures/${id}-${motion ? 'intro' : 'desktop'}.webp`;
  project.media = motion ? [
    { src: `/work/captures/${id}-intro.webp`, label: 'Opening frame', caption: 'A frame from the original website opening. Open the live project to experience the complete introduction.' },
    { src: `/work/captures/${id}-desktop.webp`, label: 'Into the website', caption: 'The destination after the introduction: the identity continues into the live website.' },
  ] : [
    { src: `/work/captures/${id}-desktop.webp`, label: 'Desktop experience', caption: project.sections[0].text },
    { src: `/work/captures/${id}-detail.webp`, label: 'A closer look', caption: project.sections[1].text },
    { src: `/work/captures/${id}-mobile.webp`, label: 'On a smaller screen', caption: 'The same live project at a 390px phone viewport. Layout and navigation adapt to the available space.', mobile: true },
  ];
  if (motion) {
    project.sections[2] = { title: 'Experience the introduction', text: 'The screenshots document the original opening and finished website. Open the live project to see its introduction in context.' };
  }
}

const panda = workDetails.find(p => p.slug === 'panda-assistant')!;
panda.cover = '/work/captures/panda-desktop.webp';
panda.recording = '/work/captures/panda-demo.webm';
panda.media = [
 {src:'/work/captures/panda-desktop.webp',label:'A conversation inside the portfolio',caption:'The live KA assistant opens as a floating panel over the portfolio. Its header identifies Panda as the KA Assistant, with controls to close the panel and start a new chat.'},
 {src:'/work/captures/panda-mobile.webp',label:'The assistant on mobile',caption:'The same chat interface at phone width, with the welcome message, name field and composer visible.',mobile:true},
];
panda.sections = [
 {title:'Open it without leaving the work',text:'The chat launcher opens a floating panel over the KA portfolio. The artwork stays visible behind it, so visitors can ask about the work while keeping their place.'},
 {title:'The actual welcome flow',text:'The first message asks what to call the visitor. A name field and Continue button sit above the message composer and Send control. The panel also has Close chat and Start a new chat controls.'},
 {title:'What the recording shows',text:'This recording shows the original portfolio and the assistant opening on desktop, then at phone width. No message was submitted during capture; the screenshots document the interface and welcome flow.'},
];

const onsite = workDetails.find(p => p.slug === 'on-site')!;
onsite.cover = '/work/captures/onsite-overview.webp';
onsite.media = [
 {src:'/work/captures/onsite-overview.webp',label:'Owner overview',caption:'Captured from OnSite’s built-in demo. The dashboard groups workers into On site, Near edge, Attention and Inactive, with search and status filters. Each worker row shows the site, last update, battery level and distance status. Demo timestamps reflect stored sample data.',mobile:true},
 {src:'/work/captures/onsite-map.webp',label:'The site map',caption:'The original Android demo’s Map controls and worker legend. Map tiles did not load in the emulator capture; the sample worker controls and status key remain visible.',mobile:true},
 {src:'/work/captures/onsite-workers.webp',label:'Worker management',caption:'The Workers tab separates the team directory from the live overview. Captured from the original app with demo records.',mobile:true},
 {src:'/work/captures/onsite-sites.webp',label:'Sites in one place',caption:'The Sites tab in the owner interface. The app keeps site management alongside attendance, alerts and the map.',mobile:true},
];
onsite.sections[1] = {title:'The owner’s actual controls',text:'The demo opens on a searchable worker overview, with On site, Near edge, Attention and Inactive totals. Rows show last contact, site, battery and distance status. Bottom navigation opens Home, Map, Alerts, Workers and Sites.'};

const staff = workDetails.find(p => p.slug === 'kaaya-dashboard')!;
staff.cover = '/work/captures/kaaya-staff-signin.webp';
staff.url = 'https://kaayacafe.pages.dev/staff';
staff.sections.unshift({title:'A separate staff entrance',text:'The public staff page opens on “A lovely service starts here”, with work email and password fields. Staff use an account created by their owner. The screenshot shows this actual sign-in screen; internal controls below are documented from the project source.'});

staff.cover = '/work/captures/staff-orders.webp';
staff.recording = '/work/captures/staff-demo.webm';
staff.demoUrl = '/work/demo/index.html';
staff.sample = true;
staff.media = [
 {src:'/work/captures/staff-orders.webp',label:'Orders, from payment to collection',caption:'Sample data in the original Kaaya staff component. Four example orders show Awaiting payment, Preparing, Ready and Accepted. Each card includes the table, items, modifiers, total and its next action.'},
 {src:'/work/captures/staff-menu.webp',label:'A menu the team can manage',caption:'The original menu controls populated with three sample dishes. Available dishes can be ordered; Paused keeps a dish visible but prevents ordering; Hidden removes it from the customer menu.'},
 {src:'/work/captures/staff-team.webp',label:'Different access for different jobs',caption:'Fictional owner, manager and kitchen accounts show the original role and access controls. The owner manages the team; managers handle payments and dishes; kitchen staff prepare orders and pause dishes.'},
 {src:'/work/captures/staff-loyalty.webp',label:'Loyalty rules in view',caption:'Sample tiers, visit bonuses and points rules in the original loyalty interface. These example values are for the demonstration and do not describe a live café programme.'},
 {src:'/work/captures/staff-mobile.webp',label:'Service on a phone',caption:'The sample dashboard at phone width. Section navigation wraps above the work area, and order cards stack for a smaller screen.',mobile:true},
];
staff.sections = [
 {title:'A sample you can actually try',text:'This demonstration runs the original Kaaya staff React component with fictional orders, dishes and staff accounts. It uses in-memory sample data; refresh to restore the starting state. Open the sample to try the workflow.'},
 {title:'One clear next step per order',text:'Confirm counter payment, accept the order, start preparation, mark it ready and complete it. The sample supports these transitions, and the totals and filters update as an order moves. Hold pauses the next action until the order is resumed.'},
 {title:'Menu availability without removing the dish',text:'Search the sample menu, then switch a dish between Available, Paused and Hidden. The original controls distinguish temporarily stopping orders from taking a dish off the customer menu.'},
 {title:'Team access and loyalty',text:'The People & access view shows sample roles and access switches. Loyalty shows sample tiers and editable points rules. These controls change the demonstration only; they do not connect to the live café.'},
];


// Kaaya's welcome doors and logo reveal are two stages of the same entrance.
// Keep all three entrance stages in the screenshot showcase.
const kaayaIntro = workDetails.find(p => p.slug === 'kaaya-cafe-intro')!;
kaayaIntro.name = 'Kaaya Café — welcome & logo reveal';
kaayaIntro.summary = 'A hanging Welcome sign, café doors opening, then the Kaaya logo reveal before the menu.';
kaayaIntro.cover = '/work/captures/kaaya-logo-reveal.webp';
kaayaIntro.media = [
 {src:'/work/captures/kaaya-welcome-doors.webp',label:'01 — The welcome at the door',caption:'The original entrance starts on two burgundy café doors, with arched glass and a hanging KAAYA Welcome sign. The sign reads “come on in”.'},
 {src:'/work/captures/kaaya-doors-opening.webp',label:'02 — The doors open',caption:'The two door panels swing outward, taking the hanging welcome sign with them. A warm ivory scene opens behind the doorway.'},
 {src:'/work/captures/kaaya-logo-reveal.webp',label:'03 — The logo takes its place',caption:'The Kaaya cup mark and wordmark resolve on the centre card. “Your table is ready” and “Good food. Great vibes” complete the welcome before the customer menu appears.'},
];
kaayaIntro.sections = [
 {title:'The welcome is the doorway',text:'This is a café arrival sequence. It begins with a Welcome board on the meeting line of two burgundy doors. The doors open outward to bring the visitor into the brand scene.'},
 {title:'The logo reveal follows through',text:'Behind the doors, the Kaaya mark and lettering resolve into the central logo card. The welcome copy then appears underneath. The logo animation and opening doors share the entrance timeline.'},
 {title:'From the identity into the menu',text:'The entrance clears to the customer menu after the logo card. The screenshots show the welcome doors, opening motion and completed logo. Open the live project to experience the entrance into the menu.'},
];
workDetails.find(p => p.slug === 'kaaya-cafe')!.sections[2] = {title:'A welcome before the menu',text:'Visitors first see the café’s Welcome board and doors. As the doors open, the Kaaya logo resolves on a central card, followed by “Your table is ready”. The entrance then clears to the menu.'};
