// Thin client for the WhatsApp Cloud API (Graph API).
import crypto from 'node:crypto';

const GRAPH = 'https://graph.facebook.com/v21.0';

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const createWhatsApp = ({ token, phoneNumberId, fetchImpl = fetch }) => {
  const send = async (to, payload) => {
    const res = await fetchImpl(`${GRAPH}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, ...payload }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`WhatsApp send failed ${res.status}: ${text.slice(0, 300)}`);
    }
    return res.json();
  };

  return {
    text: (to, body) => send(to, { type: 'text', text: { body: clip(body, 4096), preview_url: true } }),

    // Up to 3 reply buttons: [{ id, title }]
    buttons: (to, body, buttons) =>
      send(to, {
        type: 'interactive',
        interactive: {
          type: 'button',
          body: { text: clip(body, 1024) },
          action: {
            buttons: buttons.slice(0, 3).map(b => ({
              type: 'reply',
              reply: { id: b.id, title: clip(b.title, 20) },
            })),
          },
        },
      }),

    // Single-section list, up to 10 rows: [{ id, title, description? }]
    list: (to, body, buttonLabel, rows, header) =>
      send(to, {
        type: 'interactive',
        interactive: {
          type: 'list',
          ...(header ? { header: { type: 'text', text: clip(header, 60) } } : {}),
          body: { text: clip(body, 1024) },
          action: {
            button: clip(buttonLabel, 20),
            sections: [
              {
                title: clip(header || 'Options', 24),
                rows: rows.slice(0, 10).map(r => ({
                  id: r.id,
                  title: clip(r.title, 24),
                  ...(r.description ? { description: clip(r.description, 72) } : {}),
                })),
              },
            ],
          },
        },
      }),

    // A message with one link button
    link: (to, body, label, url) =>
      send(to, {
        type: 'interactive',
        interactive: {
          type: 'cta_url',
          body: { text: clip(body, 1024) },
          action: { name: 'cta_url', parameters: { display_text: clip(label, 20), url } },
        },
      }),

    markRead: messageId =>
      fetchImpl(`${GRAPH}/${phoneNumberId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', status: 'read', message_id: messageId }),
      }).catch(() => null),
  };
};

// Meta signs each webhook POST with the app secret: X-Hub-Signature-256: sha256=<hex>
export const verifySignature = (rawBody, header, appSecret) => {
  if (!appSecret) {
    return false;
  }
  if (!header || !header.startsWith('sha256=')) {
    return false;
  }
  const expected = crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');
  const given = header.slice('sha256='.length);
  if (given.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(given, 'hex'), Buffer.from(expected, 'hex'));
};

// Pull the user-facing messages out of a webhook payload
export const extractMessages = body => {
  const out = [];
  for (const entry of body?.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const names = Object.fromEntries((value.contacts || []).map(c => [c.wa_id, c.profile?.name]));
      for (const m of value.messages || []) {
        out.push({ ...m, profileName: names[m.from] || '' });
      }
    }
  }
  return out;
};

// Normalise any inbound message to { kind, id?, text? }
export const readInput = m => {
  if (m.type === 'text') {
    return { kind: 'text', text: (m.text?.body || '').trim() };
  }
  if (m.type === 'interactive') {
    const r = m.interactive?.button_reply || m.interactive?.list_reply;
    return { kind: 'choice', id: r?.id || '', text: r?.title || '' };
  }
  if (m.type === 'button') {
    return { kind: 'choice', id: m.button?.payload || '', text: m.button?.text || '' };
  }
  return { kind: 'other' };
};
