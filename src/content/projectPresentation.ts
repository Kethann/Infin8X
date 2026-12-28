/** Editable art direction for the inner project pages. Copy describes concepts, not verified results. */
export interface ProjectPresentation {
  name: string;
  subtitle: string;
  light: string; // space-separated RGB, used by the studio background
  statement: string;
  notes: { label: string; text: string }[];
}
export const projectPresentation: Record<string, ProjectPresentation> = {
  'kaaya-cafe': {
    name: 'Kaaya', subtitle: 'A café & restaurant website.', light: '220 156 96',
    statement: 'A little of the café, before you arrive.',
    notes: [
      {label:'The place',text:'A website for Kaaya, a café and restaurant.'},
      {label:'The direction',text:'Carry the feel of a real place over to the screen.'},
      {label:'A warmer welcome',text:'Hospitality sets the look: friendly, personal and easy to get around.'},
      {label:'The focus',text:'Café and restaurant identity, web design and a mobile-first layout.'},
    ],
  },
  'dolly-design-studio': {
    name: 'Dolly', subtitle: 'An agency portfolio website.', light: '214 160 92',
    statement: 'An agency introduced through its work.',
    notes: [
      {label:'The agency',text:'A portfolio for Dolly Design Studio, built around its creative work.'},
      {label:'Cinema first',text:'The site is set up like the cover of a book called Cinema.'},
      {label:'Gold on maroon',text:'A gold marquee logo and drifting stars set a classic film mood.'},
      {label:'The foundation',text:'Web design, portfolio structure and SEO.'},
    ],
  },
  'unicre8': {
    name: 'UC8', subtitle: 'A digital marketing agency website.', light: '240 132 52',
    statement: 'Make the brand stop the scroll.',
    notes: [
      {label:'The agency',text:'UniCre8 is a digital marketing agency covering marketing, content and web.'},
      {label:'One place',text:'Shoots, edits, design and the website all happen under one roof.'},
      {label:'The work table',text:'A filterable table lists the agency’s client projects.'},
      {label:'The foundation',text:'Web design, development and motion for the agency’s own site.'},
    ],
  },
  'ka': {
    name: 'KA', subtitle: 'A creative portfolio website.', light: '232 88 64',
    statement: 'Visual stories. Crafted with intention.',
    notes: [
      {label:'Art meets engineering',text:'Graphic design, UI/UX, full-stack apps and robotics in one portfolio.'},
      {label:'Film publicity',text:'Campaign and publicity design for theatrical releases sits next to interface and brand work.'},
      {label:'A crafted opening',text:'The site opens on the KA mark, lit like crystal.'},
      {label:'The foundation',text:'Design, motion and code in one personal site.'},
    ],
  },
  'shothut': {
    name: 'ShotHut', subtitle: 'A platform for photo studios.', light: '168 112 220',
    statement: 'Made of moments, meant to be shared.',
    notes: [
      {label:'The studio',text:'Galleries carry the studio’s own logo, colours and name.'},
      {label:'Finding yourself',text:'Guests scan a QR code, then use a selfie to find their photos.'},
      {label:'The living album',text:'Point a phone at a printed photo and its video plays on the page.'},
      {label:'The look',text:'Deep purple, gold lettering and a framed gallery that fills as you watch.'},
    ],
  },
};
