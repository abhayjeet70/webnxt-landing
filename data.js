export const offers = {
  'Landing pages': [
    ['Landing page', 8000, 'One focused page for your next campaign, with a clear path from first click to enquiry.'],
    ['3D landing page', 12000, 'Show your product in motion with a cinematic, interactive 3D page.']
  ],
  Websites: [
    ['Basic website', 20000, 'Five pages and one month of support. Hosting is separate.'],
    ['Standard website', 27000, 'Unlimited pages, hosting and a year of support.'],
    ['Advanced website', 50000, '3D visuals, an admin panel and database, plus hosting and a year of 24/7 support.', 'SalesNxt trial']
  ],
  'E-commerce': [
    ['E-commerce Pro', 30000, 'Launch with up to 10 products, an admin panel and a year of support.'],
    ['E-commerce Max', 40000, 'Manage up to 100 products with an admin panel and a year of dedicated support.']
  ],
  'Social media': [
    ['Social Basic', 15000, 'Four posts a week across Instagram, Facebook and LinkedIn.'],
    ['Social Standard', 25000, 'Five posts a week with social management, video editing and graphic design.'],
    ['Social Advanced', 50000, 'Add creative direction and a dedicated shoot to your social content plan.']
  ]
}

export const money = n => '₹' + n.toLocaleString('en-IN')
export const chat = message =>
  'https://wa.me/919203285340?text=' + encodeURIComponent(message)
export const hello = chat("Hi Webnxt! I'd like to discuss your 30% grand opening offer.")

export const services = [
  {
    id: 'landing',
    num: '01',
    title: 'Landing Pages',
    label: 'Landing pages',
    blurb: 'Campaign pages built to convert — clear story, sharp visuals, one decisive call to action.',
    image: '/sharda.webp',
    offer: 'From ₹5,600 with 30% off'
  },
  {
    id: 'websites',
    num: '02',
    title: 'Website Development',
    label: 'Websites',
    blurb: 'Multi-page sites with hosting options, support windows and room to grow with your brand.',
    image: '/kota.webp',
    offer: 'From ₹14,000 with 30% off'
  },
  {
    id: 'ecommerce',
    num: '03',
    title: 'E-commerce',
    label: 'E-commerce',
    blurb: 'Online stores with admin panels, product catalogues and dedicated support for your launch.',
    image: '/manasvi.webp',
    offer: 'From ₹21,000 with 30% off'
  },
  {
    id: 'social',
    num: '04',
    title: 'Social Media',
    label: 'Social media',
    blurb: 'Content calendars, design and management across Instagram, Facebook and LinkedIn.',
    image: '/meraki.webp',
    offer: 'From ₹10,500 with 30% off'
  },
  {
    id: 'marketing',
    num: '05',
    title: 'Digital Marketing',
    label: 'Digital marketing',
    blurb: 'Campaign creative, search-ready pages and growth assets that connect your brand to buyers.',
    image: '/windsor.webp',
    offer: 'Ask about launch bundles'
  },
  {
    id: 'branding',
    num: '06',
    title: 'Branding & Creative',
    label: 'Branding',
    blurb: 'Visual identity, graphics and creative direction woven into every Webnxt delivery.',
    image: '/sharda.webp',
    offer: 'Included across social packages'
  }
]

export const faqs = [
  [
    'What is the Webnxt grand launch offer?',
    'Webnxt’s grand opening offer is 30% off everything: landing pages, websites, e-commerce and social media. Starting prices begin at ₹5,600 after discount.'
  ],
  [
    'Which services are included in the 30% discount?',
    'Everything. All Webnxt services are 30% off, including every landing page, website, e-commerce and social media package on this page. We’ll confirm your scope and opening price on WhatsApp before you book.'
  ],
  [
    'When does the launch offer begin?',
    'The grand launch is on 14 December. Reach out anytime to discuss packages — we’ll confirm current opening pricing with you directly.'
  ],
  [
    'How long is the offer available?',
    'Opening availability is confirmed when you enquire. We do not publish a fixed expiry date here — ask the team on WhatsApp for the latest.'
  ],
  [
    'What is included in the website development packages?',
    'Basic includes five pages and one month of support (hosting separate). Standard includes unlimited pages, hosting and a year of support. Advanced adds 3D visuals, an admin panel and database, plus hosting, a year of 24/7 support and a trial of SalesNxt.'
  ],
  [
    'Does Webnxt develop e-commerce websites?',
    'Yes. E-commerce Pro covers up to 10 products with an admin panel and a year of support. E-commerce Max covers up to 100 products with the same support window.'
  ],
  [
    'What is included in social media management?',
    'Social Basic is four posts a week across Instagram, Facebook and LinkedIn. Standard adds five posts with management, video editing and graphic design. Advanced adds creative direction and a dedicated shoot.'
  ],
  [
    'Does Webnxt provide digital marketing services?',
    'Webnxt builds campaign-ready digital experiences and creative for growth. Tell us your goals on WhatsApp and we’ll recommend the right package mix.'
  ],
  [
    'Can I request a customized package?',
    'Yes. Share your brief on WhatsApp and we’ll shape a scope that fits — then confirm pricing before any booking advance.'
  ],
  [
    'How do I claim a launch offer?',
    'Choose a package and send the prefilled WhatsApp message. We’ll confirm the scope and opening price with you before you pay the ₹999 booking advance.'
  ],
  [
    'How soon can my page go live?',
    'For landing pages, allow 48–72 hours after we receive your copy, images and brand assets. We’ll agree on timelines for larger projects before booking.'
  ],
  [
    'Is support included?',
    'Landing pages include one year of dedicated support. Basic websites include one month. Standard and advanced websites and both store packages include one year, with 24/7 support on Advanced websites.'
  ],
  [
    'How can I contact the Webnxt team?',
    'WhatsApp +91 92032 85340, email support@webnxt.co, or call +91 92032 85340.'
  ]
]

export function isLaunchDay() {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
    const today = fmt.format(new Date())
    return today === '2026-12-14'
  } catch {
    return false
  }
}

export function launchLabel() {
  if (isLaunchDay()) return 'GRAND LAUNCH TODAY'
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date())
    const map = Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, p.value]))
    const today = `${map.year}-${map.month}-${map.day}`
    if (today > '2026-12-14') return 'LAUNCH LIVE · 30% OPENING OFFERS'
  } catch {}
  return '14 DECEMBER'
}
