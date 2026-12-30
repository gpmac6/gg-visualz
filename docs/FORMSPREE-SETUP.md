# Connect the booking form to your email (Formspree)

> The forms now send branded emails through EmailJS first (see [EMAILJS-SETUP.md](EMAILJS-SETUP.md)). Formspree, set up below, is the automatic backup.

GitHub Pages can only host files; it can't send email. **Formspree** receives the booking and contact forms and emails them to you. Visitors never leave the site or open their email app.

**⏱ About 5 minutes. You need to do this yourself,** because it involves creating an account and verifying your email.

## Steps

1. Go to **https://formspree.io** and sign up with **theggvisualz@gmail.com**. That is the inbox every booking request, contact message and photo-removal request will be delivered to. (If you already have a Formspree account under another email, add theggvisualz@gmail.com under Account → Linked Emails, verify it, and choose it as the form's target email.)
2. Verify your email address (Formspree sends a link).
3. Click **+ New Form** and name it `GG Visualz Bookings`.
4. Copy the form's endpoint, which looks like `https://formspree.io/f/xyzabcd`. You only need the last part: **`xyzabcd`**.
5. In the repo, open `src/config/site.ts`, find `forms`, and paste it:
   ```ts
   forms: {
     formspreeId: 'xyzabcd',
   },
   ```
6. Commit. After the site redeploys (2–4 min), send yourself a test booking from the live site.

The form ID is **safe to be public**. It's not a password. Never put passwords, API keys or tokens in this repository.

## Recommended Formspree settings

In your form's **Settings** on formspree.io:

- **Restrict to domain**, if your plan offers it: enter your site's domain (e.g. `yourname.github.io`, or your custom domain later). This stops other sites from using your form.
- **reCAPTCHA:** leave it **off**. The site has its own spam protection (a hidden honeypot field plus a minimum fill time), and Formspree's built-in spam filtering stays active. Formspree's reCAPTCHA would add Google cookies and a redirect.
- **Autoresponse** (a confirmation email to the customer) is a paid Formspree feature. If you turn it on, suggested text:
  > Thanks for reaching out to GG Visualz! I've received your booking request and will be in touch soon to confirm availability and the details. Your date isn't reserved until I confirm with you. — GG Visualz

## What you'll receive

- **Subject:** `GG Visualz — New Booking Request — Soccer — Jordan Smith`
- **Reply-to:** the customer's email, so you can just hit Reply
- **Body:** service, sport, date, start time, venue, location, team/opponent, athlete details, duration, budget, notes, contact info, and a submission timestamp

Contact-form messages (general questions, **photo removal requests**, licensing) come to the same inbox with their own subject line.

## Free plan limits

Formspree's free plan has a monthly submission limit. Check formspree.io/plans for current numbers. If you hit it, Formspree returns an error and the site tells the visitor the request **was not sent**. It never shows a false confirmation.

## Your responsibilities

Formspree stores submissions in your Formspree dashboard. Treat them as private client information: don't share them, and delete old submissions you no longer need (Formspree → form → Submissions). This matches the promises in the site's Privacy Policy.
