import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader.tsx'
import { site } from '../config/site.ts'
import { photographerCredit } from '../lib/content.ts'
import { usePageMeta } from '../lib/hooks.ts'
import { ContactLine, operator, updated } from './Privacy.tsx'

/**
 * Terms of Use — plain-English website terms. Review them and update
 * "lastUpdated" and "governingState" in src/config/site.ts. Not legal advice.
 */
export default function Terms() {
  usePageMeta('Terms of Use', 'Terms for using the GG Visualz website and its photographs.')
  return (
    <>
      <PageHeader eyebrow="Legal" lines={['Terms', 'of use.']} intro={<>Last updated {updated()}</>} />
      <article className="container-x prose-legal max-w-3xl pb-32">
        <p>
          These terms apply to your use of the {site.brand.name} website, operated by {operator()}. By using the site, you agree to these terms. If you don't
          agree, please don't use the site.
        </p>

        <h2>Photographs and copyright</h2>
        <p>
          All photographs, images, text, graphics, and logos on this website are owned by {photographerCredit} or used with permission, and are protected by
          copyright and other laws. All rights are reserved.
        </p>
        <p>Unless I give you written permission, you may not:</p>
        <ul>
          <li>Download, copy, screenshot for redistribution, reproduce, or edit the photographs</li>
          <li>Repost the photographs on social media, websites, or in print</li>
          <li>Remove watermarks, credits, or copyright information</li>
          <li>Use the photographs for any commercial purpose, advertising, or merchandise</li>
          <li>Use the photographs or this website's content to train, fine-tune, or prompt artificial intelligence or machine-learning systems, or scrape the site</li>
        </ul>
        <p>
          You're always welcome to share a link to this website or a collection page. To use a photo — including athletes and families who'd like to post a photo
          of themselves — please <Link to="/contact?topic=licensing">ask first</Link>
          {site.socialHandle ? <> and credit {site.socialHandle}</> : null}.
        </p>

        <h2>Booking requests</h2>
        <p>
          Submitting the booking form sends a <strong>request</strong>. It is not a reservation, contract, or guarantee of availability. A booking is confirmed
          only when I confirm it with you directly in writing. Prices, coverage, deliverables, delivery timelines, payment, and cancellation or postponement terms
          are agreed separately when a booking is confirmed. Any prices shown on this website are estimates and may change.
        </p>

        <h2>Photo removal requests</h2>
        <p>
          If you appear in a photo on this site (or are the parent or guardian of someone who does) and would like it removed, please{' '}
          <Link to="/contact?topic=removal">submit a removal request</Link>. I review every request and remove photos where appropriate.
        </p>

        <h2>Copyright complaints</h2>
        <p>If you believe content on this site infringes your copyright, contact me <ContactLine /> with a description of the work and where it appears, and I will respond promptly.</p>

        <h2>Acceptable use</h2>
        <p>
          Don't misuse the website — for example, by submitting false or spam requests, attempting to disrupt the site, or using automated tools to collect its
          content.
        </p>

        <h2>Trademarks</h2>
        <p>
          “{site.brand.name}” and the {site.brand.name} logo are brand identifiers of {site.brand.name}. Other product names, team names, and logos mentioned on
          this site belong to their respective owners and are used only for identification. Their mention does not imply affiliation or endorsement.
        </p>

        <h2>Third-party links</h2>
        <p>The site may link to other websites (such as social media). I'm not responsible for their content or practices.</p>

        <h2>Disclaimers</h2>
        <p>
          The website is provided “as is.” I work to keep information accurate, but I don't guarantee that the site will always be available, error-free, or
          complete. To the fullest extent permitted by law, {site.brand.name} is not liable for indirect, incidental, or consequential damages arising from your use
          of the website.
        </p>

        {site.legal.governingState && (
          <>
            <h2>Governing law</h2>
            <p>These terms are governed by the laws of the State of {site.legal.governingState}, without regard to its conflict-of-law rules.</p>
          </>
        )}

        <h2>Changes</h2>
        <p>I may update these terms from time to time. The “last updated” date shows when they last changed.</p>

        <h2>Contact</h2>
        <p>
          Questions about these terms? Reach me <ContactLine />.
        </p>
      </article>
    </>
  )
}
