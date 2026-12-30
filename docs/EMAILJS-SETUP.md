# Branded form emails (EmailJS)

The booking and contact forms send their emails through **EmailJS** (https://www.emailjs.com), using the GG Visualz–styled designs in [`/email-templates`](../email-templates). **Formspree** stays connected as a backup: if EmailJS is down or out of quota, the form goes through Formspree instead. That email looks plain but arrives in the same inbox. See [FORMSPREE-SETUP.md](FORMSPREE-SETUP.md).

## How it's wired

| Piece | Where |
| --- | --- |
| Public key, service ID, template IDs | `src/config/site.ts` → `forms.emailjs` |
| Email designs (source of truth) | `email-templates/booking.html`, `email-templates/contact.html` |
| Logo used in the emails | `public/branding/email-wordmark.png` (made by `npm run brand`) |
| Sending code | `src/components/booking/submit.ts` |

The EmailJS **public key** is made to be used in websites, so it's fine in the code. Never put the EmailJS **private key** or any password in the repo.

## EmailJS dashboard settings

The EmailJS **account** is signed in with the separate Gmail you use for website sign-ups. The **sending** Gmail is theggvisualz@gmail.com. Current IDs: service `service_e3npcly`, booking template `template_dvg98wx` ("GG Visualz - Booking request"), contact template `template_ojiwkgf` ("GG Visualz - Contact message").

- **Email service:** Gmail, connected to theggvisualz@gmail.com. EmailJS sends *from* that Gmail account *to* that Gmail account.
- **Templates:** one for bookings, one for contact messages (the free plan allows 2). In each template:
  - **To email:** `theggvisualz@gmail.com`
  - **From name:** `GG Visualz Website`
  - **Reply to:** `{{reply_to}}`, so hitting Reply answers the customer
  - **Subject:** `{{subject}}`
  - **Content:** paste the matching file from `/email-templates` into the code editor.
  - **Settings → Do not save private data:** on, so customers' details aren't kept in EmailJS's history.

To change a design, edit the file in `/email-templates`, then paste it into the matching EmailJS template again. Keep the `{{variable}}` names as they are: they're filled in by `submit.ts`, `BookingWizard.tsx` and `Contact.tsx`.

## Limits

The free plan allows 200 emails a month. EmailJS emails you at 80%, 95% and 100% of the quota. After that, sends fail and the site automatically falls back to Formspree (50 a month on its free plan).

## If Gmail disconnects

If you change the Gmail password or remove EmailJS's access in your Google account, EmailJS can no longer send. Forms still work through the Formspree backup. To fix it, open EmailJS → Email Services → Gmail → **Reconnect**.
