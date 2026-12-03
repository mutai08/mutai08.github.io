// Conversation logic. Everything external (WhatsApp, store, Cal.com, AI, email) is injected,
// so the flows can be tested without network access.
import { readInput } from './whatsapp.js';
import { brand, booking, services, products, portfolio, budgets, timelines } from './config.js';

const DAY = 86400;
const STATE_TTL = DAY; // abandon half-finished flows after a day
const HUMAN_TTL = 12 * 3600; // bot stays quiet this long after "talk to Mutai"
const HISTORY_TURNS = 10;

const GREETINGS = /^(hi+|hey+|hello+|habari|mambo|niaje|sasa|start|menu|main menu|0|good (morning|afternoon|evening))[!. ]*$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MENU_ROWS = [
  { id: 'menu:services', title: 'Our services', description: 'Apps, web, data, security, AI, IT, QA' },
  { id: 'menu:products', title: 'Fanisi products', description: 'POS, Rent, Reseller, ERP360' },
  { id: 'menu:book', title: 'Book a free call', description: '15 min on Google Meet' },
  { id: 'menu:quote', title: 'Get a quote', description: 'Tell us about your project' },
  { id: 'menu:work', title: 'Recent work', description: 'Projects & portfolio' },
  { id: 'menu:human', title: 'Talk to Mutai', description: 'Hand over to a person' },
];

const fmt = (iso, opts) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: brand.timeZone, ...opts }).format(new Date(iso));
const dayLabel = iso => fmt(iso, { weekday: 'short', day: 'numeric', month: 'short' });
const timeLabel = iso => fmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false });
const fullLabel = iso => `${dayLabel(iso)}, ${timeLabel(iso)} (EAT)`;

const firstName = name => (name || '').trim().split(/\s+/)[0] || '';

export const createBot = ({ wa, store, cal, ai, notify, now = () => new Date(), log = console }) => {
  const stateKey = u => `s:${u}`;
  const getState = async u => (await store.get(stateKey(u))) || null;
  const setState = (u, s) => store.set(stateKey(u), s, STATE_TTL);
  const clearState = u => store.del(stateKey(u));

  const remember = async (u, role, content) => {
    const key = `h:${u}`;
    const h = (await store.get(key)) || [];
    h.push({ role, content: content.slice(0, 1000) });
    await store.set(key, h.slice(-HISTORY_TURNS * 2), DAY);
  };

  const safeNotify = async (subject, lines) => {
    try {
      await notify.send(subject, lines);
    } catch (e) {
      log.error('notify failed', e.message);
    }
  };

  // ---------- screens ----------

  const menu = (u, name, intro) =>
    wa.list(
      u,
      intro ||
        `Hi ${firstName(name) || 'there'} 👋 You've reached ${brand.owner} · ${brand.company}. How can I help?`,
      'Choose',
      MENU_ROWS,
      'Main menu',
    );

  const servicesList = u =>
    wa.list(
      u,
      'What do you need help with?',
      'View services',
      services.map(s => ({ id: `svc:${s.id}`, title: s.title, description: s.short })),
      'Services',
    );

  const serviceDetail = (u, id) => {
    const s = services.find(x => x.id === id);
    if (!s) {
      return servicesList(u);
    }
    return wa.buttons(u, `*${s.title}*\n${s.blurb}\n\n_${s.stack}_`, [
      { id: `quote:${s.id}`, title: 'Get a quote' },
      { id: 'menu:book', title: 'Book a call' },
      { id: 'menu:main', title: 'Menu' },
    ]);
  };

  const productsList = u =>
    wa.list(
      u,
      'Ready-made systems for Kenyan businesses:',
      'View products',
      products.map(p => ({ id: `prd:${p.id}`, title: p.title, description: p.short })),
      'Products',
    );

  const productDetail = (u, id) => {
    const p = products.find(x => x.id === id);
    if (!p) {
      return productsList(u);
    }
    return wa.buttons(u, `*${p.title}*\n${p.blurb}`, [
      { id: `demo:${p.id}`, title: 'Request a demo' },
      { id: 'menu:book', title: 'Book a call' },
      { id: 'menu:main', title: 'Menu' },
    ]);
  };

  const recentWork = u =>
    wa.link(
      u,
      `Some recent work:\n${portfolio.map(p => `• ${p}`).join('\n')}`,
      'See portfolio',
      brand.portfolio,
    );

  // ---------- booking ----------

  const startBooking = async (u, name) => {
    let days;
    try {
      days = await cal.slots(now(), booking.daysAhead);
    } catch (e) {
      log.error('slots failed', e.message);
      return wa.link(u, 'Pick any open time on my calendar:', 'Open calendar', booking.link);
    }
    const open = Object.entries(days)
      .filter(([, list]) => list.length)
      .slice(0, 10);
    if (!open.length) {
      return wa.link(u, 'No open slots in the next few days. See later dates here:', 'Open calendar', booking.link);
    }
    await setState(u, { flow: 'book', step: 'day', name });
    return wa.list(
      u,
      'Free 15-minute Google Meet call. Pick a day (times in EAT):',
      'Pick a day',
      open.map(([day, list]) => ({
        id: `day:${day}`,
        title: dayLabel(list[0]),
        description: `${list.length} slots · from ${timeLabel(list[0])}`,
      })),
      'Available days',
    );
  };

  const PER_PAGE = 8;

  const showTimes = async (u, day, page = 0) => {
    let list;
    try {
      list = (await cal.slots(new Date(`${day}T00:00:00Z`), 1))[day] || [];
    } catch (e) {
      log.error('slots failed', e.message);
      return wa.link(u, 'Pick any open time on my calendar:', 'Open calendar', booking.link);
    }
    // Drop times that have already passed
    list = list.filter(s => new Date(s) > now());
    if (!list.length) {
      return startBooking(u, (await getState(u))?.name);
    }
    const slice = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    const rows = slice.map(s => ({ id: `time:${s}`, title: timeLabel(s) }));
    if (list.length > (page + 1) * PER_PAGE) {
      rows.push({ id: `tpage:${day}:${page + 1}`, title: 'Later times ▸' });
    }
    rows.push({ id: 'menu:book', title: '◂ Another day' });
    const state = (await getState(u)) || { flow: 'book' };
    await setState(u, { ...state, flow: 'book', step: 'time', day });
    return wa.list(u, `${dayLabel(list[0])}: pick a time (EAT)`, 'Pick a time', rows, 'Times');
  };

  const pickTime = async (u, iso) => {
    const state = (await getState(u)) || { flow: 'book' };
    await setState(u, { ...state, flow: 'book', step: 'email', start: iso });
    return wa.text(
      u,
      `${fullLabel(iso)} ✅\nWhat email should the Google Meet invite go to?\n(Reply CANCEL to stop.)`,
    );
  };

  const takeEmail = async (u, text, state) => {
    const email = text.trim().toLowerCase();
    if (!EMAIL.test(email)) {
      return wa.text(u, "That doesn't look like an email address. Please try again, or reply CANCEL.");
    }
    await setState(u, { ...state, step: 'confirm', email });
    return wa.buttons(u, `Confirm booking?\n📅 ${fullLabel(state.start)}\n✉️ ${email}`, [
      { id: 'bk:yes', title: 'Confirm' },
      { id: 'menu:book', title: 'Change time' },
      { id: 'bk:no', title: 'Cancel' },
    ]);
  };

  const confirmBooking = async (u, state, profileName) => {
    const name = state.name || profileName || 'WhatsApp visitor';
    try {
      await cal.book({ start: state.start, name, email: state.email, phone: `+${u}` });
    } catch (e) {
      log.error('booking failed', e.message);
      await clearState(u);
      return wa.link(
        u,
        "Sorry, I couldn't confirm that slot (it may have just been taken). Please pick a time here:",
        'Open calendar',
        booking.link,
      );
    }
    await clearState(u);
    await safeNotify(`New call booked via WhatsApp: ${name}`, [
      `${name} booked ${fullLabel(state.start)}.`,
      `Email: ${state.email}`,
      `WhatsApp: https://wa.me/${u}`,
    ]);
    return wa.text(
      u,
      `Booked! 🎉 ${fullLabel(state.start)}.\nThe Google Meet link is on its way to ${state.email}. Talk soon!`,
    );
  };

  // ---------- quote / demo lead ----------

  const startLead = async (u, name, { serviceId, productId } = {}) => {
    const about = serviceId
      ? services.find(s => s.id === serviceId)?.title
      : productId
      ? `${products.find(p => p.id === productId)?.title} demo`
      : null;
    if (!about) {
      await setState(u, { flow: 'lead', step: 'service', name });
      return wa.list(
        u,
        'Sure! What is the project about?',
        'Choose',
        [
          ...services.map(s => ({ id: `lsvc:${s.id}`, title: s.title })),
          { id: 'lsvc:product', title: 'A Fanisi product' },
          { id: 'lsvc:other', title: 'Something else' },
        ].slice(0, 10),
        'Project type',
      );
    }
    return askBudget(u, { flow: 'lead', name, about });
  };

  const askBudget = async (u, state) => {
    await setState(u, { ...state, step: 'budget' });
    return wa.list(
      u,
      `${state.about}: roughly what budget do you have in mind?`,
      'Choose budget',
      budgets.map(b => ({ id: `bud:${b.id}`, title: b.title })),
      'Budget',
    );
  };

  const askTimeline = async (u, state) => {
    await setState(u, { ...state, step: 'timeline' });
    return wa.buttons(
      u,
      'When do you need it?',
      timelines.map(t => ({ id: `tl:${t.id}`, title: t.title })),
    );
  };

  const askDetails = async (u, state) => {
    await setState(u, { ...state, step: 'details' });
    return wa.text(u, 'Last step: describe the project in one message (what it should do, who it is for).');
  };

  const finishLead = async (u, state, details, profileName) => {
    const name = state.name || profileName || 'WhatsApp visitor';
    const lead = { at: now().toISOString(), phone: u, name, ...state, details };
    delete lead.flow;
    delete lead.step;
    try {
      await store.push('leads', lead);
    } catch (e) {
      log.error('lead store failed', e.message);
    }
    await clearState(u);
    await safeNotify(`New WhatsApp lead: ${name} · ${state.about}`, [
      `Name: ${name}`,
      `WhatsApp: https://wa.me/${u}`,
      `About: ${state.about}`,
      `Budget: ${state.budget || '-'}`,
      `Timeline: ${state.timeline || '-'}`,
      '',
      details,
    ]);
    return wa.buttons(u, "Thanks! 🙏 Mutai will get back to you within 24 hours. Want to talk sooner?", [
      { id: 'menu:book', title: 'Book a call' },
      { id: 'menu:main', title: 'Menu' },
    ]);
  };

  // ---------- hand-off ----------

  const handoff = async (u, name, lastText) => {
    await store.set(`human:${u}`, 1, HUMAN_TTL);
    await clearState(u);
    await safeNotify(`WhatsApp: ${name || u} wants to talk to you`, [
      `${name || 'A visitor'} asked for a person.`,
      lastText ? `Last message: "${lastText}"` : '',
      `Reply on WhatsApp: https://wa.me/${u}`,
    ]);
    return wa.text(
      u,
      "Got it. I've let Mutai know and he'll message you here on WhatsApp shortly (Mon–Sat, EAT). Reply MENU anytime to go back to the bot.",
    );
  };

  // ---------- free text ----------

  const freeText = async (u, name, text) => {
    if (!ai) {
      return menu(u, name, "Sorry, I didn't catch that. Choose an option:");
    }
    await remember(u, 'user', text);
    let answer;
    try {
      answer = await ai.reply((await store.get(`h:${u}`)) || [{ role: 'user', content: text }]);
    } catch (e) {
      log.error('ai failed', e.message);
      return menu(u, name, "Sorry, I didn't catch that. Choose an option:");
    }
    if (!answer) {
      return menu(u, name);
    }
    await remember(u, 'assistant', answer);
    return wa.buttons(u, answer, [
      { id: 'menu:book', title: 'Book a call' },
      { id: 'menu:quote', title: 'Get a quote' },
      { id: 'menu:main', title: 'Menu' },
    ]);
  };

  // ---------- router ----------

  const handleChoice = async (u, name, id, state) => {
    const [kind, ...rest] = id.split(':');
    const arg = rest.join(':');
    switch (kind) {
      case 'menu':
        if (arg === 'services') return servicesList(u);
        if (arg === 'products') return productsList(u);
        if (arg === 'book') return startBooking(u, name);
        if (arg === 'quote') return startLead(u, name);
        if (arg === 'work') return recentWork(u);
        if (arg === 'human') return handoff(u, name);
        await clearState(u);
        return menu(u, name);
      case 'svc':
        return serviceDetail(u, arg);
      case 'prd':
        return productDetail(u, arg);
      case 'quote':
        return startLead(u, name, { serviceId: arg });
      case 'demo':
        return startLead(u, name, { productId: arg });
      case 'lsvc': {
        if (arg === 'product') return productsList(u);
        const about = arg === 'other' ? 'Other project' : services.find(s => s.id === arg)?.title;
        return askBudget(u, { ...(state || {}), flow: 'lead', name, about: about || 'Other project' });
      }
      case 'bud':
        if (state?.flow !== 'lead') return startLead(u, name);
        return askTimeline(u, { ...state, budget: budgets.find(b => b.id === arg)?.title });
      case 'tl':
        if (state?.flow !== 'lead') return startLead(u, name);
        return askDetails(u, { ...state, timeline: timelines.find(t => t.id === arg)?.title });
      case 'day':
        return showTimes(u, arg, 0);
      case 'tpage': {
        const [day, page] = arg.split(':');
        return showTimes(u, day, Number(page) || 0);
      }
      case 'time':
        return pickTime(u, arg);
      case 'bk':
        if (arg === 'yes' && state?.flow === 'book' && state.step === 'confirm') {
          return confirmBooking(u, state, name);
        }
        await clearState(u);
        return menu(u, name, 'No problem, nothing was booked. Anything else?');
      default:
        return menu(u, name);
    }
  };

  const handle = async message => {
    const u = message.from;
    const name = message.profileName;
    // WhatsApp retries webhooks: process each message id once
    if (!(await store.claim(`seen-msg:${message.id}`, 2 * DAY))) {
      return;
    }
    wa.markRead(message.id);

    const input = readInput(message);
    const text = input.text || '';
    const lower = text.toLowerCase();

    // Human mode: stay quiet unless they ask for the bot again
    if (await store.get(`human:${u}`)) {
      const wantsBot =
        (input.kind === 'text' && /^(menu|start|bot)$/i.test(lower)) ||
        (input.kind === 'choice' && input.id.startsWith('menu:'));
      if (!wantsBot) {
        return undefined;
      }
      await store.del(`human:${u}`);
    }

    const firstContact = await store.claim(`known:${u}`, 30 * DAY);
    const state = await getState(u);

    if (input.kind === 'choice') {
      return handleChoice(u, name, input.id, state);
    }
    if (input.kind !== 'text') {
      return wa.text(u, 'I can only read text for now. Reply MENU to see options.');
    }

    // Global keywords work from anywhere
    if (/^(cancel|stop|exit)$/i.test(lower)) {
      await clearState(u);
      return menu(u, name, 'Cancelled. Anything else?');
    }
    if (GREETINGS.test(text)) {
      await clearState(u);
      return menu(u, name);
    }
    if (/^(book|booking|call|meeting)$/i.test(lower)) return startBooking(u, name);
    if (/^(quote|pricing|price|cost)$/i.test(lower)) return startLead(u, name);
    if (/^(human|agent|person|mutai|talk to mutai)$/i.test(lower)) return handoff(u, name, text);
    if (/^services?$/i.test(lower)) return servicesList(u);
    if (/^products?$/i.test(lower)) return productsList(u);

    // Free text inside a flow
    if (state?.flow === 'book' && state.step === 'email') return takeEmail(u, text, state);
    if (state?.flow === 'lead' && state.step === 'details') return finishLead(u, state, text, name);

    if (firstContact) {
      return menu(u, name);
    }
    return freeText(u, name, text);
  };

  return {
    async handle(message) {
      try {
        return await handle(message);
      } catch (e) {
        log.error('bot error', e);
        try {
          await wa.text(
            message.from,
            `Sorry, something went wrong on my side. You can book here: ${booking.link} or email ${brand.email}.`,
          );
        } catch (e2) {
          log.error('fallback send failed', e2.message);
        }
        return undefined;
      }
    },
  };
};
