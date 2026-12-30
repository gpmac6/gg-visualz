import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader.tsx'
import { site } from '../config/site.ts'
import { usePageMeta } from '../lib/hooks.ts'

export const operator = () => site.legal.operatorName || site.photographer.name || 'the owner of GG Visualz'
export const updated = () =>
  new Date(site.legal.lastUpdated + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export function ContactLine() {
  return (
    <>
      through the <Link to="/contact">Contact page</Link>
      {site.contact.email && (
        <>
          {' '}
          or by email at <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        </>
      )}
    </>
  )
}

/**
 * Privacy Policy — written in plain English for a small sports photography
 * business. Review it, keep it accurate, and update "lastUpdated" in
 * src/config/site.ts whenever you change it. This is not legal advice.
 */
export default function Privacy() {
  usePageMeta('Privacy Policy', 'How GG Visualz collects, uses, and protects your information.')
  return (
    <>
      <PageHeader eyebrow="Legal" lines={['Privacy', 'policy.']} intro={<>Last updated {updated()}</>} />
      <article className="container-x prose-legal max-w-3xl pb-32">
        <p>
          This policy explains what information {site.brand.name} (“{site.brand.name},” “I,” “me”) collects through this website, how it is used, and the choices
          you have. {site.brand.name} is operated by {operator()}. The short version: I collect only what's needed to respond to your request, I don't use tracking
          cookies or advertising trackers, and I never sell your information.
        </p>

        <h2>Information I collect</h2>
        <h3>Information you choose to send</h3>
        <p>When you submit the booking form or contact form, I receive the information you enter, which may include:</p>
        <ul>
          <li>Your name, email address, and (optionally) phone number</li>
          <li>Your relationship to the athlete or team, and an optional estimated budget</li>
          <li>Event details such as the sport, date, start time, venue, location, and team names</li>
          <li>For individual athlete coverage: a jersey number and/or identifying details, and optionally an athlete's first name</li>
          <li>Any notes or messages you write</li>
        </ul>
        <p>Please don't include sensitive information (such as health details, government ID numbers, or financial information) in these forms.</p>

        <h3>Information collected automatically</h3>
        <p>
          This website does not use analytics, advertising pixels, or tracking cookies. The site is hosted on GitHub Pages, which may automatically log technical
          information such as your IP address and browser type for security and operational purposes. The forms are processed by EmailJS (with Formspree as a backup), which receive the
          information you submit along with technical data such as your IP address to deliver the message and prevent spam.
        </p>
        <p>
          The site uses your browser's temporary session storage only to prevent accidental duplicate booking submissions and to remember a preview setting. This
          data stays on your device, is not a cookie, and is cleared when you close the tab.
        </p>

        <h2>How I use information</h2>
        <ul>
          <li>To respond to your booking request or message</li>
          <li>To confirm availability, plan coverage, and communicate about your booking</li>
          <li>To locate and photograph the athlete or team you asked me to cover</li>
          <li>To deliver photos and keep basic records of bookings</li>
          <li>To protect the website and forms from spam and abuse</li>
        </ul>
        <p>I do not sell or rent personal information, and I do not use it for third-party advertising.</p>

        <h2>Who I share information with</h2>
        <p>I share information only with service providers that help run this website, and only as needed:</p>
        <ul>
          <li>
            <strong>EmailJS</strong> — delivers form submissions to my email. It is set not to keep a copy of what you submit; it keeps only basic delivery records (such as the time and whether the email was sent). See{' '}
            <a href="https://www.emailjs.com/legal/privacy-policy/" target="_blank" rel="noopener noreferrer">
              EmailJS's privacy policy
            </a>
            .
          </li>
          <li>
            <strong>Formspree</strong> — a backup that delivers form submissions to my email if EmailJS is unavailable. See{' '}
            <a href="https://formspree.io/legal/privacy-policy/" target="_blank" rel="noopener noreferrer">
              Formspree's privacy policy
            </a>
            .
          </li>
          <li>
            <strong>GitHub Pages</strong> — hosts this website. See the{' '}
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">
              GitHub Privacy Statement
            </a>
            .
          </li>
          <li>
            <strong>My email provider (Google Gmail)</strong> — sends and stores the messages I receive.
          </li>
        </ul>
        <p>I may also disclose information if required by law, or to protect the rights and safety of others.</p>

        <h2>Young athletes and children's privacy</h2>
        <p>
          Many athletes I photograph are under 18. This website is intended for adults: booking and contact requests should be submitted by someone 18 or older,
          or by a parent or guardian. The site is not directed to children under 13, and I do not knowingly collect personal information from children under 13.
          If you believe a child has sent me personal information, contact me and I will delete it.
        </p>
        <p>
          To protect young athletes, the booking form asks only for what's needed to find them on the field — usually a jersey number and team name. An athlete's
          name is optional.
        </p>

        <h2>Photographs of people</h2>
        <p>
          I photograph sporting events, and photos in the portfolio may show athletes, coaches, and spectators. I only publish photos I have the right to share, I
          don't publish private client galleries, and I don't publish location data from photo files (it's removed automatically). If you or your child appear in a
          photo on this website and you'd like it removed, <Link to="/contact?topic=removal">send a photo removal request</Link> and I will review it promptly.
        </p>

        <h2>How long I keep information</h2>
        <p>
          I keep booking and contact messages for as long as needed to respond, provide the service, and keep reasonable business records, and then delete them.
          You can ask me to delete your information at any time.
        </p>

        <h2>Your choices and rights</h2>
        <p>
          You can ask to see, correct, or delete the personal information I have about you by contacting me <ContactLine />. Depending on where you live (for
          example, California, Colorado, Virginia, or the European Union), you may have additional rights under local law, and I will honor valid requests.
        </p>
        <p>
          <strong>Do Not Track:</strong> because this site does not track you across websites, it does not change its behavior in response to Do Not Track or
          Global Privacy Control signals — there's no tracking to turn off.
        </p>

        <h2>Security</h2>
        <p>
          This site is served over HTTPS, and form submissions are sent over encrypted connections. No submissions are stored on this website. No method of
          transmission or storage is completely secure, but I take reasonable steps to protect your information.
        </p>

        <h2>Links to other sites</h2>
        <p>This site links to social media and other websites. Their privacy practices are their own; please review their policies.</p>

        <h2>Changes to this policy</h2>
        <p>If I update this policy, I'll change the “last updated” date at the top of this page.</p>

        <h2>Contact</h2>
        <p>
          Questions about privacy? Reach me <ContactLine />.
        </p>
      </article>
    </>
  )
}
