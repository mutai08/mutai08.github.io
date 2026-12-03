// Cal.com API v2: read open slots and create bookings for a public event type.
const API = 'https://api.cal.com/v2';

export const createCal = ({ username, eventSlug, timeZone, apiKey, fetchImpl = fetch }) => {
  const auth = apiKey ? { Authorization: `Bearer ${apiKey}` } : {};

  // Returns { 'YYYY-MM-DD': ['2026-12-04T09:00:00.000+03:00', ...], ... }
  const slots = async (fromDate, days) => {
    const start = fromDate.toISOString().slice(0, 10);
    const end = new Date(fromDate.getTime() + days * 86400000).toISOString().slice(0, 10);
    const qs = new URLSearchParams({ eventTypeSlug: eventSlug, username, start, end, timeZone });
    const res = await fetchImpl(`${API}/slots?${qs}`, {
      headers: { 'cal-api-version': '2024-09-04', ...auth },
    });
    if (!res.ok) {
      throw new Error(`Cal slots failed ${res.status}`);
    }
    const json = await res.json();
    const out = {};
    for (const [day, list] of Object.entries(json.data || {})) {
      out[day] = (list || []).map(s => (typeof s === 'string' ? s : s.start)).filter(Boolean);
    }
    return out;
  };

  const book = async ({ start, name, email, phone }) => {
    const res = await fetchImpl(`${API}/bookings`, {
      method: 'POST',
      headers: { 'cal-api-version': '2026-02-25', 'Content-Type': 'application/json', ...auth },
      body: JSON.stringify({
        start: new Date(start).toISOString(),
        eventTypeSlug: eventSlug,
        username,
        attendee: { name, email, timeZone, ...(phone ? { phoneNumber: phone } : {}) },
        metadata: { source: 'whatsapp-bot' },
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.status !== 'success') {
      throw new Error(`Cal booking failed ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
    }
    return json.data;
  };

  return { slots, book };
};
