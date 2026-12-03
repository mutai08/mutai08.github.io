module.exports = {
  name: 'Mutai Patrick',
  email: 'kipkiruimutaipatrick@gmail.com',
  phone: '+254703188031',

  // WhatsApp bot (whatsapp-bot/). Put the bot's number here once it's live on the Cloud API,
  // e.g. '254712345678'. Until then WhatsApp links open a chat with your own phone number.
  whatsappBot: {
    number: '',
    greeting: 'Hi',
  },

  // Cal.com booking. Create a free Cal.com account with username "mutai08" and a 15-minute
  // event with slug "15min" (Google Meet as location, Mon–Sat availability), or change this
  // to whatever your link is: cal.com/<calLink>
  booking: {
    calLink: 'mutai08/15min',
    durationLabel: '15-minute Google Meet',
    availabilityLabel: 'Monday – Saturday, East Africa Time',
  },

  // Contact form endpoint. FormSubmit forwards messages to your inbox with no account;
  // the first message sends an activation email you must confirm once.
  contactFormEndpoint: 'https://formsubmit.co/ajax/kipkiruimutaipatrick@gmail.com',

  socialMedia: [
    { name: 'GitHub', url: 'https://github.com/mutai08' },
    { name: 'Linkedin', url: 'https://www.linkedin.com/in/mutai-patrick/' },
    { name: 'Twitter', url: 'https://twitter.com/___mutai' },
    { name: 'Instagram', url: 'https://instagram.com/_.mutai' },
    { name: 'Codepen', url: 'https://codepen.io/mutai08' },
  ],

  navLinks: [
    { name: 'About', url: '/#about' },
    { name: 'Experience', url: '/#jobs' },
    { name: 'Work', url: '/#projects' },
    { name: 'Skills', url: '/#skills' },
    { name: 'Book', url: '/#book' },
    { name: 'Contact', url: '/#contact' },
  ],

  skillGroups: [
    {
      title: 'Software Engineering',
      items: [
        'JavaScript',
        'TypeScript',
        'React',
        'Next.js',
        'Node.js',
        'Flutter / Dart',
        'C# / Xamarin',
        'PHP',
        'Python / Django',
        'Tailwind CSS',
        'Git & GitHub',
        'Docker',
      ],
    },
    {
      title: 'Data & Backend',
      items: [
        'PostgreSQL',
        'Supabase',
        'Neon',
        'Firebase',
        'MySQL',
        'REST API integration',
        'KRA eTIMS',
        'M-Pesa',
        'WhatsApp Cloud API',
        'Power BI',
        'Zoho Analytics',
      ],
    },
    {
      title: 'QA & Support',
      items: [
        'Playwright',
        'End-to-end testing',
        'UAT',
        'Bug triage',
        'Technical documentation',
        'User onboarding & training',
        'IT support',
        'KEMIS / NEMIS',
      ],
    },
  ],

  education: [
    {
      title: 'BSc Information Technology',
      org: 'Mount Kenya University',
      note: 'Second Class Honours',
    },
  ],

  certifications: [
    { title: 'Data Analytics', org: 'ALX', date: 'Nov 2025' },
    { title: 'Data Analytics', org: 'ICT Authority & Data Breed Africa', date: '2024' },
    { title: 'Oracle Autonomous Database Cloud Professional', org: 'Oracle', date: '2023' },
    { title: 'Oracle Cloud Data Management', org: 'Oracle', date: '2023' },
    { title: 'Programming Essentials in Python', org: 'Cisco', date: '2020' },
    { title: 'Cybersecurity', org: 'Cisco', date: '2020' },
  ],

  colors: {
    green: '#64ffda',
    navy: '#0a192f',
    darkNavy: '#020c1b',
  },

  srConfig: (delay = 200, viewFactor = 0.25) => ({
    origin: 'bottom',
    distance: '20px',
    duration: 500,
    delay,
    rotate: { x: 0, y: 0, z: 0 },
    opacity: 0,
    scale: 1,
    easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    mobile: true,
    reset: false,
    useDelay: 'always',
    viewFactor,
    viewOffset: { top: 0, right: 0, bottom: 0, left: 0 },
  }),

  // One place that builds every WhatsApp link on the site
  whatsappLink: () => {
    const { whatsappBot, phone } = module.exports;
    const n = (whatsappBot.number || phone).replace(/\D/g, '');
    return `https://wa.me/${n}?text=${encodeURIComponent(whatsappBot.greeting || 'Hi')}`;
  },
};
