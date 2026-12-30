# Legal & privacy checklist

> I'm not a lawyer, and this isn't legal advice. It's a practical checklist for a small U.S. sports photography business. Laws vary by state; for anything you're unsure about, a short consult with a local small-business attorney is worth it.

## ✅ Already built into the website

| Area | What the site does |
|---|---|
| **Privacy policy** | `/privacy`: plain-English policy covering what's collected, why, who processes it (EmailJS, Formspree, Gmail, GitHub), retention, deletion requests, kids' privacy, and Do Not Track. Linked from the footer and both forms. |
| **Terms of use** | `/terms`: copyright ownership, no reuse or AI training without permission, booking requests aren't contracts, trademark notice, disclaimers. |
| **Minors (COPPA)** | The site isn't directed to children under 13. Forms require confirming you're 18+ or a parent/guardian. The booking form asks only for a jersey number and team; an athlete's name is optional. |
| **Consent** | Required checkbox on both forms linking to the Privacy Policy. |
| **No tracking** | No analytics, ad pixels or tracking cookies, so **no cookie banner is legally needed**. Fonts are self-hosted, so no Google Fonts IP sharing. |
| **No stored submissions** | Nothing is stored on the website. Forms go to your email via EmailJS (Formspree as backup). |
| **Photo privacy** | All metadata (including GPS) is stripped from published images. RAW, PSD and `private/` folders are git-ignored. |
| **Photo removal** | Footer link plus a "Photo removal request" option on the Contact page. |
| **Copyright notice** | Footer: "All photographs © … All rights reserved." |
| **AI scraping** | `robots.txt` blocks known AI crawlers (with a custom domain), and `noai` / `noimageai` meta tags are on every page. |
| **Honest claims** | No fake testimonials, clients, stats or prices. Booking requests are clearly labelled "pending confirmation". |
| **Trademarks** | Equipment names are used only to identify products, with a non-affiliation notice. The logo and 3D lens are original. Nothing copies Nike, Adidas, Sony or others. |
| **Accessibility** | Keyboard navigation, focus states, alt text, labels, reduced-motion support and good contrast (aimed at WCAG 2.1 AA). |

## 📝 Fill in (in `src/config/site.ts` → `legal`)

- [ ] `operatorName`: your legal name or business name (shown in the Privacy Policy and Terms)
- [ ] `governingState`: the U.S. state whose laws govern the Terms
- [ ] `contact.email`: gives people a direct way to reach you for privacy and removal requests
- [ ] Update `lastUpdated` whenever you change the policies

## ⚠️ Things only you can do

1. **Business name check.** Search "GG Visualz" (and "GG Visuals") on the USPTO trademark search (https://tmsearch.uspto.gov) and your state's business registry to make sure no one else in photography is using it.
2. **Register your business.** Many states and towns require a DBA ("doing business as") filing to operate under a name that isn't your legal name. Check your county or state.
3. **Taxes.** Photography income is taxable, and in some states photography services or digital photo sales carry **sales tax**. Check your state's revenue department.
4. **Booking agreements.** Before shooting, send clients a simple written agreement (email is fine) covering price, what's delivered, when, payment, cancellation or postponement, and **usage rights**. You keep copyright; clients usually get personal-use rights.
5. **Venue and league rules.** Many high schools, athletic associations and venues have **media or photography policies**, and some restrict selling photos of games or require credentials for sideline access. Ask the athletic director or event organizer before shooting from the field.
6. **Model releases.** Editorial or portfolio display of public sporting events is generally fine in the U.S. But **using an identifiable person's photo in advertising** (for example, promoting your own business on a flyer or paid ad) usually needs a signed model release, and for **minors**, a parent's signature.
7. **Be extra careful with minors.** Never publish full names, schools *and* jersey numbers together for under-18 athletes, honor every removal request quickly, and never post anything that reveals a child's location or schedule.
8. **Only publish what you have rights to.** Don't post client-paid private galleries without permission, or photos where a contract says otherwise.
9. **Delete old form data.** Periodically clear old submissions in EmailJS history, Formspree and your inbox once you no longer need them.
10. **Insurance (optional).** General liability and equipment insurance protects you and your gear at events.
