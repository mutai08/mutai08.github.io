// WhatsApp Cloud API webhook (Vercel function, Web Request/Response signature).
//   GET  — Meta's one-time verification handshake
//   POST — incoming messages
import { createWhatsApp, verifySignature, extractMessages } from '../lib/whatsapp.js';
import { storeFromEnv } from '../lib/store.js';
import { createCal } from '../lib/cal.js';
import { createAI } from '../lib/ai.js';
import { createNotifier } from '../lib/notify.js';
import { createBot } from '../lib/bot.js';
import { booking, brand } from '../lib/config.js';

const env = process.env;

let bot;
const getBot = () => {
  if (!bot) {
    bot = createBot({
      wa: createWhatsApp({ token: env.WHATSAPP_TOKEN, phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID }),
      store: storeFromEnv(env),
      cal: createCal({
        username: booking.calUsername,
        eventSlug: booking.calEventSlug,
        timeZone: brand.timeZone,
        apiKey: env.CAL_API_KEY,
      }),
      ai: createAI({ apiKey: env.ANTHROPIC_API_KEY, model: env.AI_MODEL || undefined }),
      notify: createNotifier({
        apiKey: env.RESEND_API_KEY,
        from: env.RESEND_FROM || 'WhatsApp Bot <onboarding@resend.dev>',
        to: env.OWNER_EMAIL || brand.email,
      }),
    });
  }
  return bot;
};

export function GET(request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');
  if (mode === 'subscribe' && token && token === env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return new Response('Forbidden', { status: 403 });
}

export async function POST(request) {
  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get('x-hub-signature-256'), env.WHATSAPP_APP_SECRET)) {
    return new Response('Invalid signature', { status: 401 });
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    return new Response('Bad JSON', { status: 400 });
  }
  const messages = extractMessages(body);
  // Handle messages before responding: Vercel may freeze the function once the response is sent.
  for (const m of messages) {
    await getBot().handle(m);
  }
  return new Response('OK', { status: 200 });
}
