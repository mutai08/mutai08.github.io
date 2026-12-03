// Business facts the bot is allowed to state. Edit here — the bot (and the AI) never invent others.

export const brand = {
  owner: 'Mutai Patrick',
  company: 'Fanisi Africa Technologies',
  email: 'kipkiruimutaipatrick@gmail.com',
  portfolio: 'https://mutai08.github.io',
  github: 'https://github.com/mutai08',
  timeZone: 'Africa/Nairobi',
};

export const booking = {
  calUsername: 'mutai08',
  calEventSlug: '15min',
  link: 'https://cal.com/mutai08/15min',
  daysAhead: 10,
};

// Row titles must be ≤ 24 chars, descriptions ≤ 72 (WhatsApp list limits).
export const services = [
  {
    id: 'software',
    title: 'Mobile & Desktop Apps',
    short: 'Android, iOS and desktop apps',
    blurb: 'Cross-platform and native apps for Android, iOS and desktop.',
    stack: 'Flutter, React Native, .NET MAUI, Kotlin, Swift, Electron',
  },
  {
    id: 'web',
    title: 'Web & Cloud Systems',
    short: 'Websites, portals, APIs, cloud',
    blurb: 'Websites, client portals, dashboards and APIs, deployed to the cloud.',
    stack: 'Next.js, React, Node.js, Django, Laravel, PostgreSQL, Docker',
  },
  {
    id: 'data',
    title: 'BI & Data Analytics',
    short: 'Dashboards, reporting, ETL',
    blurb: 'Executive dashboards, reporting and data pipelines.',
    stack: 'Power BI, Tableau, Superset, Python, SQL, ETL',
  },
  {
    id: 'security',
    title: 'Cyber Security',
    short: 'VAPT, ISO 27001, ODPC compliance',
    blurb: 'Penetration testing, security audits and Kenya Data Protection Act compliance.',
    stack: 'VAPT, ISO 27001, ODPC, SIEM/SOC, Zero-Trust, cloud audits',
  },
  {
    id: 'ai',
    title: 'AI & Automation',
    short: 'AI assistants, WhatsApp bots, ML',
    blurb: 'AI business assistants, WhatsApp bots and workflow automation.',
    stack: 'RAG/LLMs, Python, LangChain, computer vision, n8n/Zapier',
  },
  {
    id: 'it',
    title: 'IT Support & Consulting',
    short: 'Managed IT, cloud migration, ERP',
    blurb: 'Managed IT and helpdesk, cloud migration, backups, ERP and CTO advisory.',
    stack: 'AWS/Azure, networking, disaster recovery, ERP',
  },
  {
    id: 'qa',
    title: 'QA & Test Automation',
    short: 'Playwright E2E, UAT, bug triage',
    blurb: 'End-to-end test suites, UAT and release QA for web platforms.',
    stack: 'Playwright, E2E, regression, UAT',
  },
];

export const products = [
  {
    id: 'pos',
    title: 'Fanisi POS',
    short: 'Retail & restaurant POS, eTIMS, M-Pesa',
    blurb: 'Offline-first POS for shops, supermarkets and restaurants: multi-branch stock, barcodes, KRA eTIMS invoices, M-Pesa STK Push.',
  },
  {
    id: 'rent',
    title: 'Fanisi Rent',
    short: 'Property & rent management',
    blurb: 'Automated rent invoicing, M-Pesa Paybill reconciliation, tenant and lease tracking, SMS reminders, maintenance tickets.',
  },
  {
    id: 'reseller',
    title: 'Fanisi Reseller',
    short: 'ISP, hotspot & reseller billing',
    blurb: 'MikroTik/FreeRADIUS integration, automatic PPPoE disconnect/reconnect, reseller tiers, instant M-Pesa billing.',
  },
  {
    id: 'erp',
    title: 'Fanisi ERP360',
    short: 'CRM, HR, payroll & accounting',
    blurb: 'One SME workspace: CRM, HR and Kenyan payroll (PAYE, SHIF, NSSF, Housing Levy), accounting and projects.',
  },
];

export const portfolio = [
  'TMIS Africa: inventory & asset app (Flutter)',
  'Airsup Kenya: fleet & load control dashboard',
  'Fanisi Audit: accounting firm site + admin',
  'Dorin Learning Hub: CBE tutoring platform',
  'Effective 40: KCSE analysis PWA',
  'Tunga: 30-test Playwright QA suite',
];

export const budgets = [
  { id: 'b1', title: 'Under KES 50,000' },
  { id: 'b2', title: 'KES 50k – 150k' },
  { id: 'b3', title: 'KES 150k – 500k' },
  { id: 'b4', title: 'Above KES 500k' },
  { id: 'b5', title: 'Not sure yet' },
];

export const timelines = [
  { id: 't1', title: 'ASAP' },
  { id: 't2', title: '1 – 3 months' },
  { id: 't3', title: 'Flexible' },
];
