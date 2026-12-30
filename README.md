# My portfolio site

The code for my personal site. It shows my projects, my work experience, my certifications and a contact form.

I started it in v0, then redesigned it around a laptop and my lab server. You pick an alert, and a beam of light takes it to the server and brings the answer back.

## What it's built with

- Next.js, React and Tailwind CSS
- Three.js for the laptop and the server
- Resend for the contact form. The form posts to my own API route, so the email key stays on the server

## Where things are

| File | What's in it |
|---|---|
| `lib/portfolio.ts` | All the text: projects, jobs, certifications and skills |
| `app/page.tsx` | The page itself |
| `components/alert-lab.tsx`, `lib/alert-lab/` | The laptop and the server |
| `components/motion.tsx` | The typing, the sliding and the smooth scrolling |
| `app/api/send-email/route.ts` | Sends the contact form |

## How I run it

```bash
pnpm install
pnpm dev
```

The contact form needs `RESEND_API_KEY`. I can also set `CONTACT_EMAIL` to choose where messages go.
