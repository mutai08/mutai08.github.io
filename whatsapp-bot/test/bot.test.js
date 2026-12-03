import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createBot } from '../lib/bot.js';
import { createMemoryStore } from '../lib/store.js';
import { createWhatsApp, verifySignature, extractMessages } from '../lib/whatsapp.js';
import { createCal } from '../lib/cal.js';

const NOW = new Date('2026-12-03T07:00:00Z'); // Thu 10:00 EAT

const fakeWa = () => {
  const sent = [];
  const rec = type => async (to, ...args) => sent.push({ type, to, args });
  return {
    sent,
    last: () => sent[sent.length - 1],
    text: rec('text'),
    buttons: rec('buttons'),
    list: rec('list'),
    link: rec('link'),
    markRead: () => {},
  };
};

const SLOTS = {
  '2026-12-04': Array.from({ length: 12 }, (_, i) => `2026-12-04T${String(8 + i).padStart(2, '0')}:00:00.000+03:00`),
  '2026-12-05': ['2026-12-05T09:00:00.000+03:00'],
  '2026-12-06': [],
};

const setup = (over = {}) => {
  const wa = fakeWa();
  const store = createMemoryStore();
  const booked = [];
  const mails = [];
  const cal = {
    slots: async (from, days) =>
      days === 1 ? { [from.toISOString().slice(0, 10)]: SLOTS[from.toISOString().slice(0, 10)] || [] } : SLOTS,
    book: async b => {
      booked.push(b);
      return { uid: 'abc' };
    },
    ...over.cal,
  };
  const ai = over.ai === null ? null : over.ai || { reply: async () => 'We build web and mobile apps. Reply QUOTE for a quote.' };
  const notify = { send: async (s, l) => mails.push({ s, l }) };
  const bot = createBot({ wa, store, cal, ai, notify, now: () => NOW, log: { error: () => {} } });
  let n = 0;
  const say = text => bot.handle({ id: `m${++n}`, from: '254700000001', profileName: 'Jane Wanjiku', type: 'text', text: { body: text } });
  const tap = id => bot.handle({ id: `m${++n}`, from: '254700000001', profileName: 'Jane Wanjiku', type: 'interactive', interactive: { type: 'list_reply', list_reply: { id, title: id } } });
  return { wa, store, booked, mails, say, tap, bot };
};

test('greeting shows the main menu with the visitor first name', async () => {
  const { wa, say } = setup();
  await say('Hi');
  const m = wa.last();
  assert.equal(m.type, 'list');
  assert.match(m.args[0], /Hi Jane/);
  assert.equal(m.args[2].length, 6);
});

test('all list rows and buttons respect WhatsApp length limits', async () => {
  const { wa, say, tap } = setup();
  await say('hi');
  await tap('menu:services');
  await tap('menu:products');
  await tap('menu:quote');
  await tap('menu:book');
  await tap('day:2026-12-04');
  for (const s of wa.sent) {
    if (s.type === 'list') {
      assert.ok(s.args[2].length <= 10, 'max 10 rows');
      for (const r of s.args[2]) {
        assert.ok(r.title.length <= 24, `row title too long: ${r.title}`);
        assert.ok(!r.description || r.description.length <= 72, `desc too long: ${r.description}`);
        assert.ok(r.id.length <= 200);
      }
    }
    if (s.type === 'buttons') {
      assert.ok(s.args[1].length <= 3);
      for (const b of s.args[1]) assert.ok(b.title.length <= 20, `button too long: ${b.title}`);
    }
  }
});

test('service detail → quote flow captures a lead and emails the owner', async () => {
  const { wa, store, mails, say, tap } = setup();
  await say('hi');
  await tap('menu:services');
  await tap('svc:web');
  assert.match(wa.last().args[0], /Web & Cloud Systems/);
  await tap('quote:web');
  assert.equal(wa.last().type, 'list'); // budget
  await tap('bud:b2');
  assert.equal(wa.last().type, 'buttons'); // timeline
  await tap('tl:t1');
  assert.match(wa.last().args[0], /describe the project/);
  await say('A booking site for my salon in Westlands');
  assert.match(wa.last().args[0], /within 24 hours/);
  const leads = await store.get('leads');
  assert.equal(leads.length, 1);
  assert.equal(leads[0].about, 'Web & Cloud Systems');
  assert.equal(leads[0].budget, 'KES 50k – 150k');
  assert.equal(leads[0].timeline, 'ASAP');
  assert.equal(leads[0].details, 'A booking site for my salon in Westlands');
  assert.equal(mails.length, 1);
  assert.match(mails[0].s, /New WhatsApp lead: Jane Wanjiku/);
  assert.ok(mails[0].l.includes('WhatsApp: https://wa.me/254700000001'));
});

test('product demo request goes straight to budget', async () => {
  const { wa, say, tap } = setup();
  await say('hi');
  await tap('menu:products');
  await tap('prd:pos');
  assert.match(wa.last().args[0], /eTIMS/);
  await tap('demo:pos');
  assert.match(wa.last().args[0], /Fanisi POS demo/);
});

test('booking flow: day → paged times → email → confirm books on Cal.com', async () => {
  const { wa, booked, mails, say, tap } = setup();
  await say('hi');
  await tap('menu:book');
  const days = wa.last();
  assert.equal(days.type, 'list');
  assert.equal(days.args[2].length, 2, 'days without slots are hidden');
  assert.equal(days.args[2][0].title, 'Fri 4 Dec');

  await tap('day:2026-12-04');
  const page0 = wa.last().args[2];
  assert.equal(page0.length, 10); // 8 times + later + another day
  assert.equal(page0[0].title, '08:00');
  assert.equal(page0[8].id, 'tpage:2026-12-04:1');

  await tap('tpage:2026-12-04:1');
  const page1 = wa.last().args[2];
  assert.equal(page1[0].title, '16:00');

  await tap('time:2026-12-04T10:00:00.000+03:00');
  assert.match(wa.last().args[0], /Fri 4 Dec, 10:00/);

  await say('not-an-email');
  assert.match(wa.last().args[0], /doesn't look like an email/);

  await say('Jane@Example.com');
  assert.equal(wa.last().type, 'buttons');
  assert.match(wa.last().args[0], /jane@example.com/);

  await tap('bk:yes');
  assert.equal(booked.length, 1);
  assert.equal(booked[0].start, '2026-12-04T10:00:00.000+03:00');
  assert.equal(booked[0].email, 'jane@example.com');
  assert.equal(booked[0].name, 'Jane Wanjiku');
  assert.match(wa.last().args[0], /Booked!/);
  assert.match(mails[0].s, /New call booked/);
});

test('booking falls back to the calendar link if Cal.com fails', async () => {
  const { wa, say } = setup({ cal: { slots: async () => { throw new Error('down'); } } });
  await say('book');
  assert.equal(wa.last().type, 'link');
  assert.equal(wa.last().args[2], 'https://cal.com/mutai08/15min');
});

test('failed booking (slot taken) sends the calendar link and clears state', async () => {
  const { wa, store, say, tap } = setup({ cal: { book: async () => { throw new Error('409'); } } });
  await say('book');
  await tap('day:2026-12-05');
  await tap('time:2026-12-05T09:00:00.000+03:00');
  await say('a@b.co');
  await tap('bk:yes');
  assert.equal(wa.last().type, 'link');
  assert.equal(await store.get('s:254700000001'), undefined);
});

test('duplicate webhook deliveries are processed once', async () => {
  const { wa, bot } = setup();
  const msg = { id: 'dup', from: '254700000001', profileName: 'Jane', type: 'text', text: { body: 'hi' } };
  await bot.handle(msg);
  await bot.handle(msg);
  assert.equal(wa.sent.length, 1);
});

test('free text after first contact gets a short AI answer with action buttons', async () => {
  const { wa, say } = setup();
  await say('hi');
  await say('Do you build school management systems?');
  const m = wa.last();
  assert.equal(m.type, 'buttons');
  assert.match(m.args[0], /web and mobile/);
});

test('without an AI key, free text falls back to the menu', async () => {
  const { wa, say } = setup({ ai: null });
  await say('hi');
  await say('what do you do?');
  assert.equal(wa.last().type, 'list');
  assert.match(wa.last().args[0], /didn't catch/);
});

test('first message that is a question still gets the menu', async () => {
  const { wa, say } = setup();
  await say('how much is a website?');
  assert.equal(wa.last().type, 'list');
});

test('hand-off notifies the owner, silences the bot, and MENU resumes', async () => {
  const { wa, mails, say } = setup();
  await say('hi');
  await say('human');
  assert.match(wa.last().args[0], /let Mutai know/);
  assert.match(mails[0].s, /wants to talk to you/);
  const before = wa.sent.length;
  await say('hello? are you there');
  assert.equal(wa.sent.length, before, 'bot stays quiet');
  await say('menu');
  assert.equal(wa.last().type, 'list');
});

test('cancel exits a flow', async () => {
  const { wa, store, say } = setup();
  await say('book');
  await say('cancel');
  assert.match(wa.last().args[0], /Cancelled/);
  assert.equal(await store.get('s:254700000001'), undefined);
});

test('errors send a fallback message instead of failing silently', async () => {
  const { wa, bot } = setup();
  wa.list = async () => { throw new Error('boom'); };
  await bot.handle({ id: 'e1', from: '2547', profileName: '', type: 'text', text: { body: 'hi' } });
  assert.match(wa.last().args[0], /something went wrong/);
});

test('signature verification', () => {
  const body = '{"a":1}';
  const sig = `sha256=${crypto.createHmac('sha256', 'shh').update(body).digest('hex')}`;
  assert.equal(verifySignature(body, sig, 'shh'), true);
  assert.equal(verifySignature(body, sig, 'other'), false);
  assert.equal(verifySignature(body, undefined, 'shh'), false);
  assert.equal(verifySignature(body, sig, undefined), false);
});

test('extractMessages attaches the profile name', () => {
  const msgs = extractMessages({
    entry: [{ changes: [{ value: { contacts: [{ wa_id: '2547', profile: { name: 'Ann' } }], messages: [{ id: 'x', from: '2547', type: 'text', text: { body: 'hi' } }] } }] }],
  });
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].profileName, 'Ann');
  assert.deepEqual(extractMessages({ entry: [{ changes: [{ value: { statuses: [{}] } }] }] }), []);
});

test('WhatsApp client sends well-formed list payloads', async () => {
  const calls = [];
  const wa = createWhatsApp({
    token: 't',
    phoneNumberId: '123',
    fetchImpl: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body), auth: init.headers.Authorization });
      return { ok: true, json: async () => ({}) };
    },
  });
  await wa.list('2547', 'Body', 'Choose a very long label here', [{ id: 'a', title: 'A title that is far too long for WhatsApp' }], 'Menu');
  const c = calls[0];
  assert.equal(c.url, 'https://graph.facebook.com/v21.0/123/messages');
  assert.equal(c.auth, 'Bearer t');
  assert.equal(c.body.interactive.type, 'list');
  assert.ok(c.body.interactive.action.button.length <= 20);
  assert.ok(c.body.interactive.action.sections[0].rows[0].title.length <= 24);
});

test('Cal client parses slots and sends booking body', async () => {
  const calls = [];
  const cal = createCal({
    username: 'mutai08',
    eventSlug: '15min',
    timeZone: 'Africa/Nairobi',
    fetchImpl: async (url, init = {}) => {
      calls.push({ url, init });
      if (url.includes('/slots')) {
        return { ok: true, json: async () => ({ status: 'success', data: { '2026-12-04': [{ start: '2026-12-04T09:00:00.000+03:00' }] } }) };
      }
      return { ok: true, json: async () => ({ status: 'success', data: { uid: 'u1' } }) };
    },
  });
  const s = await cal.slots(NOW, 7);
  assert.deepEqual(s, { '2026-12-04': ['2026-12-04T09:00:00.000+03:00'] });
  assert.match(calls[0].url, /eventTypeSlug=15min&username=mutai08&start=2026-12-03&end=2026-12-10&timeZone=Africa%2FNairobi/);
  assert.equal(calls[0].init.headers['cal-api-version'], '2024-09-04');
  await cal.book({ start: '2026-12-04T09:00:00.000+03:00', name: 'Jane', email: 'j@x.co', phone: '+2547' });
  const body = JSON.parse(calls[1].init.body);
  assert.equal(body.start, '2026-12-04T06:00:00.000Z');
  assert.equal(body.attendee.timeZone, 'Africa/Nairobi');
});
