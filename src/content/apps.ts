export interface AppProject {
  id: string;
  name: string;
  logo: string;
  description: string;
  details: { label: string; text: string }[];
  screenshots: { src: string; alt: string }[];
}

// Replace the temporary logos and add app copy and screenshot paths here.
// Put screenshot files in public/apps and reference them as /apps/filename.webp.
export const apps: AppProject[] = [
  { id: 'on-site', name: 'On site', logo: '/apps/on-site.webp',
    description: 'An Android app for construction and field teams. Workers check in on site, and the owner sees who’s there.',
    details: [
      { label: 'For the owner', text: 'A searchable overview of workers, sites and alerts, with a map.' },
      { label: 'For workers', text: 'A separate, simpler tracker that records attendance by location.' },
    ],
    screenshots: [
      { src: '/work/captures/onsite-overview.webp', alt: 'The owner’s overview. Demo data.' },
      { src: '/work/captures/onsite-workers.webp', alt: 'The Workers tab. Demo data.' },
      { src: '/work/captures/onsite-sites.webp', alt: 'The Sites tab. Demo data.' },
    ] },
  { id: 'infinitree', name: 'infinitree', logo: '/apps/infinitree.webp', description: '', details: [], screenshots: [] },
  { id: 'ar', name: 'AR', logo: '/apps/ar.webp', description: '', details: [], screenshots: [] },
  { id: 'shothut', name: 'ShotHut', logo: '/apps/shothut.webp',
    description: 'A web app for photo studios. Guests see an event’s photos as they’re taken, find their own with a selfie, and watch printed albums come to life.',
    details: [
      { label: 'Live galleries', text: 'Guests scan a QR code and the gallery opens in their browser. There’s no app to install.' },
      { label: 'Selfie search', text: 'One selfie finds a guest’s photos. The selfie isn’t stored.' },
      { label: 'Albums that play', text: 'Point a phone at a printed photo and its video plays on the page.' },
    ],
    screenshots: [
      { src: '/work/captures/shothut-desktop.webp', alt: 'The ShotHut home page, with its sample gallery.' },
      { src: '/work/captures/shothut-detail.webp', alt: 'How guests join, find their photos and see the studio’s own branding.' },
      { src: '/work/captures/shothut-mobile.webp', alt: 'The same page on a phone.' },
    ] },
  { id: 'kaaya-pos', name: 'Kaaya Café POS', logo: '/apps/kaaya-pos.webp',
    description: 'The billing and order system for Kaaya. One computer at the counter runs it, and waiter tablets, phones and the kitchen screen open it in their browser over the shop Wi-Fi.',
    details: [
      { label: 'On the floor', text: 'A live table map shows what’s cooking, what’s ready and who wants the bill.' },
      { label: 'In the kitchen', text: 'Orders appear with their notes and allergies, and turn red when they’re running late.' },
      { label: 'Works offline', text: 'It keeps going when the internet is down.' },
    ],
    screenshots: [
      { src: '/apps/kaaya-pos-tables.webp', alt: 'The table map, with a “Do next” list for the team. Sample data.' },
      { src: '/apps/kaaya-pos-order.webp', alt: 'Taking an order and billing a table. Sample data.' },
      { src: '/apps/kaaya-pos-kitchen.webp', alt: 'The kitchen screen, sorted by waiting time. Sample data.' },
    ] },
  { id: 'harvey-bond', name: 'Harvey & Bond', logo: '/apps/harvey-bond.webp',
    description: 'An order and cutting app for the Harvey & Bond furniture workshop. It takes a customer’s order, works out the parts and plans how to cut the boards. Still in development.',
    details: [
      { label: 'From order to parts', text: 'Enter the size of a bed or cabinet and see it drawn, with every part listed.' },
      { label: 'Cutting blueprint', text: 'Each board gets a layout, a cut order and a waste report.' },
      { label: 'Less waste', text: 'Leftover pieces are checked before new boards are used. The customer’s size is never changed to save wood.' },
    ],
    screenshots: [
      { src: '/apps/harvey-bond-orders.webp', alt: 'The orders list, with progress through ten steps. Sample data.' },
      { src: '/apps/harvey-bond-new-order.webp', alt: 'A new bed order, with a 3D view of its parts. Sample data.' },
      { src: '/apps/harvey-bond-blueprint.webp', alt: 'The cutting blueprint and waste report. Sample data.' },
    ] },
  { id: 'ledger', name: 'Ledger', logo: '/apps/ledger.webp',
    description: 'A web app that replaces the handwritten accounts book. It keeps every customer’s dues, payments and interest in one place, on a phone or a laptop.',
    details: [
      { label: 'Interest, worked out', text: 'Simple or compound, by the day, month or year. One rate for everyone, or a customer’s own.' },
      { label: 'Nothing gets lost', text: 'Entries are never deleted. A mistake is corrected with a new entry, so the full history stays.' },
      { label: 'In your language', text: 'Switch the whole app to Telugu, Hindi, Tamil and more from one menu.' },
    ],
    screenshots: [
      { src: '/apps/ledger-dashboard.webp', alt: 'The dashboard: what’s owed, what’s been paid and today’s entries. Sample data.' },
      { src: '/apps/ledger-interest.webp', alt: 'Setting the interest rate, with what it means per day, month and year. Sample data.' },
      { src: '/apps/ledger-telugu.webp', alt: 'The same dashboard in Telugu. Sample data.' },
    ] },
];
