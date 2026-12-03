# WhatsApp bot

Automated WhatsApp assistant for Mutai Patrick · Fanisi Africa Technologies, on Meta's
**WhatsApp Cloud API**, running as a Vercel serverless function. No npm dependencies.

## What it does

| Visitor sends | Bot does |
| --- | --- |
| `Hi`, `Hello`, `Habari`, `Menu`… (or anything, the first time) | Main menu: Services · Fanisi products · Book a free call · Get a quote · Recent work · Talk to Mutai |
| Picks a service / product | 2-line summary + **Get a quote** / **Request a demo** / **Book a call** buttons |
| **Book a call** / `book` | Live open days from Cal.com → times (EAT) → asks email → confirms → books the 15-min Google Meet on Cal.com. Falls back to the Cal.com link if anything fails. |
| **Get a quote** / `quote` | Project type → budget → timeline → one-message description → saves the lead and emails you |
| **Talk to Mutai** / `human` | Emails you a `wa.me` link to reply from your own WhatsApp; bot goes quiet for 12 h (visitor sends `menu` to resume) |
| Any other question | Short AI answer (1–3 sentences, Claude) from the facts in `lib/config.js` only, no prices, + Book / Quote / Menu buttons. Without an AI key it shows the menu. |
| `cancel` | Leaves any flow |

Edit services, products, budgets and portfolio lines in **`lib/config.js`**. The AI is only allowed to state what's there.

## Setup (about 30 minutes)

### 1. Meta / WhatsApp Cloud API
1. Go to <https://developers.facebook.com> → **Create app** → type **Business** → add the **WhatsApp** product.
2. Under **WhatsApp → API Setup**, add a phone number for the bot. It must **not** already be
   registered in the WhatsApp or WhatsApp Business app (use a new SIM, or remove it from the app
   first). Meta's free test number works for trying it out.
3. Copy the **Phone number ID**.
4. Create a permanent token: **Business Settings → Users → System users** → add a system user →
   **Generate token** for this app with `whatsapp_business_messaging` and
   `whatsapp_business_management`.
5. **App settings → Basic** → copy the **App secret**.

### 2. Vercel
1. **Add New → Project** → import `mutai08/mutai08.github.io` → **Root Directory: `whatsapp-bot`**,
   Framework preset **Other**, no build command.
2. **Storage → Marketplace → Upstash Redis (free tier)** → connect it to this project. That adds
   `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically. (Needed: it remembers where each
   visitor is in a flow.)
3. **Settings → Environment Variables**:

| Variable | Value |
| --- | --- |
| `WHATSAPP_TOKEN` | system-user token from step 1.4 |
| `WHATSAPP_PHONE_NUMBER_ID` | from step 1.3 |
| `WHATSAPP_APP_SECRET` | from step 1.5 |
| `WHATSAPP_VERIFY_TOKEN` | any long random string you make up |
| `RESEND_API_KEY` | your Resend key (lead / booking / hand-off emails) |
| `RESEND_FROM` | optional, e.g. `Fanisi Bot <bot@fanisiafrica.co.ke>` once the domain is verified in Resend. Default `onboarding@resend.dev` only delivers to your Resend account email. |
| `OWNER_EMAIL` | optional, defaults to `kipkiruimutaipatrick@gmail.com` |
| `ANTHROPIC_API_KEY` | optional, turns on AI answers (console.anthropic.com) |
| `AI_MODEL` | optional, default `claude-haiku-5-5` |
| `CAL_API_KEY` | optional, only if Cal.com ever requires auth |

4. Deploy, then open `https://<your-project>.vercel.app/api/health`. Every value should be `true`
   (except the optional ones you skipped).

### 3. Connect the webhook
Meta → **WhatsApp → Configuration → Webhook → Edit**:
- Callback URL: `https://<your-project>.vercel.app/api/webhook`
- Verify token: the same `WHATSAPP_VERIFY_TOKEN`
- Then **Manage → subscribe to `messages`**.

### 4. Test, then switch the site over
Send "Hi" to the bot number. When it works, put the number in the site's `src/config.js` →
`whatsappBot.number` (digits only, e.g. `254712345678`). Every WhatsApp button on the site will
then open the bot.

## Costs
- Meta doesn't charge for replies to people who message you first (service conversations) under
  its current pricing; check Meta's pricing page before running marketing campaigns.
- Vercel and Upstash free tiers cover a portfolio's traffic.
- AI answers use the Claude API (paid per use; Haiku is the cheapest model). Leave the key out to run without AI.

## Development
```sh
cd whatsapp-bot
npm test   # 20 tests, all network calls mocked
```

Files: `api/webhook.js` (endpoint), `api/health.js`, `lib/bot.js` (flows), `lib/config.js`
(business facts), `lib/whatsapp.js`, `lib/cal.js`, `lib/ai.js`, `lib/notify.js`, `lib/store.js`.

Security: every webhook POST is checked against Meta's `X-Hub-Signature-256` with your app secret;
duplicate deliveries are ignored; secrets live only in Vercel env vars.
