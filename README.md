# mutai08.github.io

Portfolio of **Mutai Patrick**, software engineer and QA engineer in Nairobi.

Built with [Gatsby 5](https://www.gatsbyjs.com/). Design adapted from
[Brittany Chiang's v4](https://github.com/bchiang7/v4) (used with attribution, as she asks).

## What's in it

- Hero, About, Experience tabs, Featured projects, Other projects grid, project archive (`/archive`)
- Skills & Credentials (skill groups, education, certifications)
- **Book a Call** — Cal.com inline calendar (15-min Google Meet)
- Contact form (FormSubmit → email), WhatsApp and email links
- Light/dark theme toggle (remembers choice, follows system on first visit)
- Resume viewer dialog with PDF download
- WhatsApp bot (`whatsapp-bot/`, deployed separately on Vercel): see [its README](whatsapp-bot/README.md)

## Editing content

| What | Where |
| --- | --- |
| Name, email, phone, socials, nav, skills, education, certifications, booking link | `src/config.js` |
| Hero text | `src/components/sections/hero.js` |
| About text | `src/components/sections/about.js` |
| Jobs | `content/jobs/<Company>/index.md` |
| Featured projects (with image) | `content/featured/<Project>/index.md` + `cover.png` |
| Other projects | `content/projects/<Project>.md` (`showInProjects: true` to show on the homepage) |
| Resume | `static/resume.pdf` |
| Profile photo | `src/images/me.jpg` |

## One-time setup

1. **Cal.com** — sign up at cal.com with username `mutai08`, create a 15-minute event with slug
   `15min`, set location to Google Meet and availability Mon–Sat. If you use a different link,
   change `booking.calLink` in `src/config.js`.
2. **Contact form** — the first message sent from the live site triggers a FormSubmit
   activation email to `kipkiruimutaipatrick@gmail.com`. Click the link once.
3. **GitHub Pages** — repo Settings → Pages → Source: **GitHub Actions**.

## Local development

```sh
nvm use            # Node 22
npm ci --legacy-peer-deps
npm run develop    # http://localhost:8000
npm run build && npm run serve   # production preview on :9000
```

## Custom domain (later)

When `mutailabs.co.ke` is ready: add `static/CNAME` containing `mutailabs.co.ke`, set `SITE_URL`
in `.github/workflows/deploy.yml`, point the domain's DNS at GitHub Pages, and enable HTTPS in
Settings → Pages.
