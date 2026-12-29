import type { CSSProperties } from 'react';

export type WorkDetail = {
  slug: string; name: string; /** one friendly line that says why it is worth a look */ hook: string; summary: string; cover?: string; url?: string;
  services: string[]; type: string; media?: { src: string; label: string; caption: string; mobile?: boolean }[]; recording?: string; demoUrl?: string; sample?: boolean; sections: { title: string; text: string }[];
};
export const serviceCopy: Record<string, { title: string; intro: string }> = {
  websites: { title: 'Websites & web apps', intro: 'Five websites with five very different personalities. Open one to see how it looks, how it works and where to find it live.' },
  apps: { title: 'Apps & software', intro: 'Tools for real working days: ordering a meal, running a crew. See the screens people actually use.' },
  dashboards: { title: 'Dashboards', intro: 'The screens behind the scenes. See how the Kaaya team runs service and how OnSite owners keep an eye on every site.' },
  'ai-automation': { title: 'AI & automation', intro: 'A chat assistant with a face. Meet the panda that welcomes visitors to the KA portfolio.' },
  'motion-branding': { title: 'Motion & branding', intro: 'Logos that make an entrance. See the opening moments of KA, Dolly, Kaaya Café and UC8.' },
};
export const workDetails: WorkDetail[] = [
  { slug:'kaaya-cafe', name:'Kaaya Café', type:'Website & ordering', services:['websites','apps'], cover:'/work/kaaya.webp', url:'https://kaayacafe.pages.dev/', hook:'Come on in. Your table is ready.', summary:'The doors swing open, the menu appears, and ordering takes a few taps. Guests scan the code on their table, make a dish their own and follow the order from kitchen to table.', sections:[
    {title:'Browse, choose, make it yours', text:'Guests look through the food and drinks, open a dish, adjust it to taste and add it to the cart. The QR code on a table already knows which table it is. Come in without one and you get the takeaway menu.'},
    {title:'From cart to order', text:'After checkout, guests can follow their order on its own page. On the other side, the café team sees it arrive and moves it along until it’s ready.'},
    {title:'Identity in motion', text:'The Kaaya logo and intro animation introduce the café before the menu. The visual identity continues through the typography, dish presentation and ordering interface.'}] },
  { slug:'dolly-design-studio', name:'Dolly Design Studio', type:'Agency portfolio', services:['websites'], cover:'/work/dolly.webp', url:'https://dollydstudio.pages.dev/', hook:'A portfolio that opens like a film.', summary:'Gold marquee letters, deep maroon and drifting stars. It feels like the lights going down just before the studio’s work begins.', sections:[
    {title:'The purpose',text:'Dolly Design Studio works in film publicity and title design. It needed a place of its own to introduce the studio and show the work.'},
    {title:'The visual language',text:'It opens like the cover of a book. Gold marquee letters, deep maroon and drifting stars keep the cinema feeling going all the way down the page.'},
    {title:'The opening',text:'The logo makes its entrance first, then the studio’s work takes over. It’s best seen moving, so open the live site and let it play.'}] },
  { slug:'unicre8', name:'UC8', type:'Agency website', services:['websites'], cover:'/work/uc8.webp', url:'https://uc8.vercel.app/', hook:'One loud home for a busy agency.', summary:'UniCre8 shoots, edits, designs and builds. Its website brings all of that under one roof, with a client list you can filter in a tap.', sections:[
    {title:'The agency',text:'UniCre8 is a digital marketing agency that handles shoots, edits, design and web. The site explains all of it without making anyone dig.'},
    {title:'Exploring the work',text:'Client projects sit in one table. Filter it, and only the kind of work you care about stays.'},
    {title:'Brand and motion',text:'The UC8 logo opens the site with its own short animation, so the brand arrives before the pitch does.'}] },
  { slug:'ka', name:'KA', type:'Creative portfolio', services:['websites'], cover:'/work/ka-desktop.webp', url:'https://kethan.pages.dev/', hook:'Art on one side, engineering on the other.', summary:'Graphic design, apps and film publicity share one portfolio. It opens on a KA mark lit like crystal, and a panda is there to chat.', sections:[
    {title:'The portfolio',text:'Graphic design, app interfaces and full-stack builds live side by side with film publicity and brand work. One person, one address.'},
    {title:'The introduction',text:'The first thing you see is the KA mark, lit like crystal. It sets the mood for everything after it.'},
    {title:'The panda assistant',text:'A small panda waits in the corner, ready to chat. It has its own project page if you’d like to meet it properly.'}] },
  { slug:'shothut', name:'ShotHut', type:'Photo studio platform', services:['websites'], cover:'/work/shothut.webp', url:'https://shothut.pages.dev/', hook:'Made of moments, meant to be shared.', summary:'Guests scan a code, take one selfie and find their own photos. Printed albums play video, and everything carries the studio’s own name.', sections:[
    {title:'Made for photo studios',text:'ShotHut opens with a sample celebration: photos arrive in a live gallery, a selfie finds the guest’s own pictures, and those become their gallery. Visitors can step through it or play the whole story.'},
    {title:'From a scan to a gallery',text:'Photos go from the camera to the guests’ gallery during the event. Guests scan a QR code and it opens in the browser, with no app to install. One selfie finds their photos, and the selfie isn’t stored. The studio’s logo, colours and name stay on the gallery.'},
    {title:'Albums that play',text:'Point a phone at a printed photo in a ShotHut album and its video plays on the page. The site has its own Scan page for this.'}] },
  { slug:'on-site', name:'OnSite', type:'Android app', services:['apps','dashboards'], cover:'/apps/on-site.svg', hook:'Know who’s on site, without the phone calls.', summary:'An Android app for construction and field teams. Owners see the whole crew at a glance. Workers get one simple screen for their own attendance.', sections:[
    {title:'Who uses it',text:'Two kinds of people, two different apps in one. Owners get the full picture. Workers get only what they need: their own attendance.'},
    {title:'The owner dashboard',text:'The owner interface brings site attendance and worker status into a supervisor view. A demo dashboard is available inside the app for exploring the interface with sample data.'},
    {title:'The worker’s side',text:'The app knows when a worker is on site from the phone’s location, even in the background. When the battery runs low it checks less often.'},
    {title:'What it is built with',text:'Kotlin and Jetpack Compose for the app, Firebase for sign-in and data, and MapLibre with OpenStreetMap for the maps.'}] },
  { slug:'kaaya-dashboard', name:'Kaaya staff dashboard', type:'Operations dashboard', services:['dashboards'], hook:'The kitchen side of the café.', summary:'Orders come in, get cooked and go out. This is where the Kaaya team runs service, updates the menu and decides who can do what. There’s a sample version you can play with.', sections:[
    {title:'Orders',text:'Staff review incoming orders and move them through the service workflow: confirm counter payment, accept an order, prepare it and mark it ready or complete.'},
    {title:'Menu controls',text:'A dedicated menu tab gives the team access to the café’s items and categories, alongside the separate live orders view.'},
    {title:'Team & permissions',text:'The team tab is restricted to the owner. Staff access depends on role, so the kitchen and owner do not receive the same controls.'},
    {title:'Loyalty',text:'The portal includes a loyalty view for eligible staff roles. Kitchen accounts do not receive that tab.'}] },
  { slug:'panda-assistant', name:'KA panda assistant', type:'AI chatbot & character animation', services:['ai-automation'], url:'https://kethan.pages.dev/', hook:'A portfolio with someone home.', summary:'Tap the panda and a chat opens right over the artwork, so visitors can ask about the work without losing their place.', sections:[
    {title:'The assistant',text:'A chat interface gives the assistant a conversational home, with the panda as its recognisable character.'},
    {title:'The character',text:'Panda animation is part of the experience, giving the assistant a visual personality alongside the conversation.'},
    {title:'The work',text:'The KA project combines the chatbot interface with character animation. Open the original KA portfolio to explore the assistant in its project context.'}] },
];
const brands = workDetails.filter(p => ['ka','dolly-design-studio','kaaya-cafe','unicre8'].includes(p.slug));
for (const p of brands) workDetails.push({ slug:`${p.slug}-intro`, name:`${p.name} — logo & intro`, type:'Motion & branding', services:['motion-branding'], cover:p.cover, url:p.url, hook:'The first few seconds, designed.', summary:`The logo and opening animation we made for ${p.name}: what visitors see before anything else.`, sections:[
  {title:'The identity',text:p.sections.find(s => /visual language|introduction|Identity in motion|Brand and motion/.test(s.title))?.text ?? p.summary},
  {title:'The introduction',text:`The ${p.name} logo is where the animation begins. It plays first, then hands over to the website.`},
  {title:'See the original animation',text:'Watch the captured original introduction and compare its opening frame with the finished website.'},
] });
export const workCopy = {
  all: 'All work', back: '← All work', browse: 'Browse all work', contact: 'Discuss a project', original: 'Open the live site', demo: 'Try the sample dashboard',
  explore: 'See the projects', screens: 'See the screens', what: 'What it is', did: 'What we did', where: 'Find it at', onPhone: 'On Android phones',
  inside: 'What’s inside', closer: 'Take a closer look.', closerText: 'Real screens from the real project. Tap any of them to see it full size.',
  closerSample: 'The real staff screens, filled with made-up orders and people. Tap any of them to see it full size.',
  enlarge: 'View larger', previousShot: 'Previous screenshot', nextShot: 'Next screenshot', closeShot: 'Close screenshot',
  ask: 'Got something like this in mind?', askText: 'Tell us what you’re picturing. A rough idea is a perfectly good place to start.',
  previousProject: 'Previous project', nextProject: 'Next project', related: 'You might also like',
  unavailable: 'We couldn’t find that project.', unavailableText: 'It may have moved. Everything we’ve made is on the Work page.', notFoundService: 'We couldn’t find that service.',
} as const;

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
/** What the first two screenshots show: [label, caption] for the opening screen and for a second one. */
const captions: Record<string, [[string, string], [string, string]]> = {
  kaaya: [['The menu', 'Categories on top, favourites first, and an Add button on every dish.'], ['The welcome at the door', 'Two burgundy doors and a hanging sign greet every guest before the menu appears.']],
  dolly: [['The opening screen', 'The studio’s name in gold marquee letters, with stars drifting past.'], ['Meet the studio', 'The introduction, written like the first page of a book called Cinema.']],
  uc8: [['The opening screen', 'Big type, a glowing dial and everything the agency does running along the bottom.'], ['Meet the agency', 'One promise in large letters, with the work table starting right below it.']],
  ka: [['The opening screen', 'The KA mark, lit like red crystal.'], ['The story so far', 'The introduction writes itself onto the page, caught here halfway through, above a timeline of the work.']],
  shothut: [['The opening screen', 'The promise in gold, next to a sample gallery filling up with photos.'], ['How it works', 'Three cards explain it all: scan the code, find your face, see the studio’s name on everything.']],
};
for (const project of workDetails) {
  const base = project.slug.replace(/-intro$/, '');
  const id = captureIds[base];
  if (!id) continue;
  const motion = project.services.includes('motion-branding');
  project.cover = `/work/captures/${id}-${motion ? 'intro' : 'desktop'}.webp`;
  project.media = motion ? [
    { src: `/work/captures/${id}-intro.webp`, label: 'Opening frame', caption: 'One frame from the opening. Open the live site to watch the whole thing move.' },
    { src: `/work/captures/${id}-desktop.webp`, label: 'Into the website', caption: 'Where the opening leads: the same look carries straight on into the site.' },
  ] : [
    { src: `/work/captures/${id}-desktop.webp`, label: captions[id][0][0], caption: captions[id][0][1] },
    { src: `/work/captures/${id === 'kaaya' ? 'kaaya-welcome-doors' : `${id}-detail`}.webp`, label: captions[id][1][0], caption: captions[id][1][1] },
    { src: `/work/captures/${id}-mobile.webp`, label: 'In your hand', caption: 'The same site on a phone. The layout and the menu rearrange themselves to fit.', mobile: true },
  ];
  // KA leads with the mark on its brighter background, the same picture as on the Work screen (on request)
  if (id === 'ka') {
    project.cover = '/work/ka-desktop.webp';
    project.media[0] = { src: project.cover, label: 'The KA mark', caption: 'Cut like red crystal, over a deep violet and blue sky. Open the live site to watch it move.' };
  }
  if (motion) {
    project.sections[2] = { title: 'See it move', text: 'Screenshots can only show so much of something that moves. Open the live site to watch it play.' };
  }
}

const panda = workDetails.find(p => p.slug === 'panda-assistant')!;
panda.cover = '/work/captures/panda-desktop.webp';
panda.recording = '/work/captures/panda-demo.webm';
panda.media = [
 {src:'/work/captures/panda-desktop.webp',label:'A conversation inside the portfolio',caption:'The panda’s chat open over the portfolio, with the artwork still in view behind it.'},
 {src:'/work/captures/panda-mobile.webp',label:'The assistant on mobile',caption:'The same chat on a phone, starting with a hello and your name.',mobile:true},
];
panda.sections = [
 {title:'Open it without leaving the work',text:'The chat opens as a small panel over the portfolio. The artwork stays right behind it, so nobody loses their place.'},
 {title:'It asks your name first',text:'The panda starts by asking what to call you. After that you can chat, start over or close it whenever you like.'},
 {title:'What the recording shows',text:'The portfolio with the panda’s chat opening, first on a computer and then on a phone. It shows the welcome only; no messages were sent while recording.'},
];

const onsite = workDetails.find(p => p.slug === 'on-site')!;
onsite.cover = '/work/captures/onsite-overview.webp';
onsite.media = [
 {src:'/work/captures/onsite-overview.webp',label:'Owner overview',caption:'The app’s own demo, with made-up workers. Totals sit on top, and every row shows the site, the last update and the battery.',mobile:true},
 {src:'/work/captures/onsite-map.webp',label:'The site map',caption:'The map screen with its worker controls and colour key. The map itself hadn’t loaded when this picture was taken.',mobile:true},
 {src:'/work/captures/onsite-workers.webp',label:'Worker management',caption:'The whole team in one list, separate from the live overview.',mobile:true},
 {src:'/work/captures/onsite-sites.webp',label:'Sites in one place',caption:'Every site has its place here, next to attendance, alerts and the map.',mobile:true},
];
onsite.sections[1] = {title:'The owner’s view',text:'Open it and you can see who’s on site, who’s near the edge and who needs attention. Search for anyone to check where they are, when they last updated and how much battery they have left. Map, alerts, workers and sites are one tap away.'};

const staff = workDetails.find(p => p.slug === 'kaaya-dashboard')!;
staff.cover = '/work/captures/kaaya-staff-signin.webp';
staff.url = 'https://kaayacafe.pages.dev/staff';
staff.sections.unshift({title:'A separate staff entrance',text:'The public staff page opens on “A lovely service starts here”, with work email and password fields. Staff use an account created by their owner. The screenshot shows this actual sign-in screen; internal controls below are documented from the project source.'});

staff.cover = '/work/captures/staff-orders.webp';
staff.recording = '/work/captures/staff-demo.webm';
staff.demoUrl = '/work/demo/index.html';
staff.sample = true;
staff.media = [
 {src:'/work/captures/staff-orders.webp',label:'Orders, from payment to collection',caption:'Four sample orders at four different stages. Each card shows the table, the dishes, the total and the one thing to do next.'},
 {src:'/work/captures/staff-menu.webp',label:'A menu the team can manage',caption:'Three sample dishes. Each one can be available, paused or hidden, and guests see the change on their menu.'},
 {src:'/work/captures/staff-team.webp',label:'Different access for different jobs',caption:'Made-up people, real roles. The owner runs the team, managers handle payments and dishes, and the kitchen cooks and pauses what has run out.'},
 {src:'/work/captures/staff-loyalty.webp',label:'Loyalty rules in view',caption:'Tiers, visit bonuses and points on one page. The numbers here are examples, not the café’s real programme.'},
 {src:'/work/captures/staff-mobile.webp',label:'Service on a phone',caption:'The same dashboard on a phone, with the orders stacked one under another.',mobile:true},
];
staff.sections = [
 {title:'A sample you can actually try',text:'This is the real Kaaya staff screen, filled with made-up orders, dishes and people. Press anything you like: nothing reaches the café, and a refresh puts it all back.'},
 {title:'One clear next step per order',text:'Paid, accepted, cooking, ready, done. Every order shows just the next thing to do, and the totals keep up as it moves. Need a minute? Put it on hold.'},
 {title:'Menu availability without removing the dish',text:'Out of tiramisu? Pause it: guests still see it but can’t order it. Hide it and it leaves the menu completely. Bring it back whenever you’re ready.'},
 {title:'Team access and loyalty',text:'The owner decides who can do what, so the kitchen sees the kitchen’s tools and nothing else. The loyalty page sets the tiers and points for regulars. Everything here is sample data.'},
];


// Kaaya's welcome doors and logo reveal are two stages of the same entrance.
// Keep all three entrance stages in the screenshot showcase.
const kaayaIntro = workDetails.find(p => p.slug === 'kaaya-cafe-intro')!;
kaayaIntro.name = 'Kaaya Café — welcome & logo reveal';
kaayaIntro.hook = 'Two doors, one sign: come on in.';
kaayaIntro.summary = 'A Welcome sign hangs on the café doors. They swing open, the Kaaya logo settles into place, and the menu is waiting behind it.';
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
