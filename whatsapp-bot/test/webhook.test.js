import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.WHATSAPP_TOKEN = 'tok';
process.env.WHATSAPP_PHONE_NUMBER_ID = '999';
process.env.WHATSAPP_VERIFY_TOKEN = 'verify-me';
process.env.WHATSAPP_APP_SECRET = 'app-secret';

const sent = [];
globalThis.fetch = async (url, init = {}) => {
  sent.push({ url: String(url), body: init.body ? JSON.parse(init.body) : null });
  return { ok: true, json: async () => ({}), text: async () => '' };
};

const { GET, POST } = await import('../api/webhook.js');

test('GET verification returns the challenge only with the right token', async () => {
  const ok = GET(new Request('https://x/api/webhook?hub.mode=subscribe&hub.verify_token=verify-me&hub.challenge=42'));
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), '42');
  const bad = GET(new Request('https://x/api/webhook?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=42'));
  assert.equal(bad.status, 403);
});

test('POST rejects unsigned payloads and answers signed ones', async () => {
  const payload = JSON.stringify({
    entry: [{ changes: [{ value: {
      contacts: [{ wa_id: '254711111111', profile: { name: 'Otieno' } }],
      messages: [{ id: 'wamid.1', from: '254711111111', type: 'text', text: { body: 'Hello' } }],
    } }] }],
  });
  const unsigned = await POST(new Request('https://x/api/webhook', { method: 'POST', body: payload }));
  assert.equal(unsigned.status, 401);

  const sig = `sha256=${crypto.createHmac('sha256', 'app-secret').update(payload).digest('hex')}`;
  const res = await POST(new Request('https://x/api/webhook', { method: 'POST', body: payload, headers: { 'x-hub-signature-256': sig } }));
  assert.equal(res.status, 200);
  const reply = sent.find(s => s.body?.type === 'interactive');
  assert.ok(reply, 'bot replied');
  assert.equal(reply.url, 'https://graph.facebook.com/v21.0/999/messages');
  assert.equal(reply.body.to, '254711111111');
  assert.match(reply.body.interactive.body.text, /Hi Otieno/);
});
