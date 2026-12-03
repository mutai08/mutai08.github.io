// Email the owner about leads, bookings and hand-off requests via Resend.
export const createNotifier = ({ apiKey, from, to, fetchImpl = fetch }) => {
  if (!apiKey || !to) {
    return { send: async () => null };
  }
  return {
    async send(subject, lines) {
      const text = lines.filter(Boolean).join('\n');
      const res = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject, text }),
      });
      if (!res.ok) {
        throw new Error(`Resend failed ${res.status}`);
      }
      return res.json();
    },
  };
};
