import React from 'react'
import { EMAIL } from '../data.js'
import Nav from './Nav.jsx'
import Footer from './Footer.jsx'

const mail = <a href={'mailto:' + EMAIL}>{EMAIL}</a>

const PAGES = {
  terms: {
    title: 'Terms &', accent: 'conditions.', updated: '2 November 2026',
    intro: 'These terms apply to your use of the Last Frame Studio website. By using the site, you agree to them.',
    sections: [
      ['Using this site', 'You may browse the site and contact us about a project. Please do not misuse it, interfere with how it works, or copy its content for commercial use without our permission.'],
      ['Project work', 'Nothing on this site is a binding offer. Scope, price, timelines, revisions and ownership of any video we make are set out in a separate written agreement between you and Last Frame Studio.'],
      ['Content and trademarks', 'The videos, text and design on this site belong to Last Frame Studio or its licensors. Client names and logos belong to their respective owners and are shown only to identify work or relationships.'],
      ['No warranty', 'We work to keep the site accurate and available, but it is provided as it is, without any promise that it will always be complete, current or uninterrupted.'],
      ['Limitation of liability', 'To the extent the law allows, Last Frame Studio is not liable for indirect or consequential loss arising from your use of this site.'],
      ['External links', 'The site may link to other websites. We do not control them and are not responsible for their content or practices.'],
      ['Governing law', 'These terms are governed by the laws of India.'],
      ['Changes', 'We may update these terms from time to time. The date at the top of this page shows the latest version.'],
      ['Contact', <>Questions? Write to {mail}</>],
    ],
  },
  privacy: {
    title: 'Privacy', accent: 'policy.', updated: '8 December 2026',
    intro: 'This policy explains what information Last Frame Studio receives when you use this website, and how it is used.',
    sections: [
      ['What we collect', <>
        When you send the brief form on this site, the details you entered (your phone number and, if you add them, your name, email address, the kind of film you want and your message) are sent to our inbox through EmailJS, an email delivery service. If the form cannot send, your own email app opens with the same details instead. If you email us directly, we receive what you include, such as your name, email address, phone number, company name and details about your product or project.
      </>],
      ['How we use it', 'We use this information to reply to you, discuss your project and carry out any work we agree on. We do not sell it.'],
      ['Cookies and tracking', 'This site uses Google Analytics and Mixpanel to understand how it is used: which pages are opened, how far down the page visitors get, roughly where visitors are from, and which device and browser they use. Google Analytics sets cookies in your browser for this, and Mixpanel stores a random visitor id in your browser\'s local storage. The reports we see are aggregated; we do not use them to identify you, and we do not use advertising trackers. You can block these cookies and this storage in your browser settings or with the Google Analytics opt-out add-on without affecting the site, and Mixpanel honours your browser\'s Do Not Track setting.'],
      ['Third-party services', "The site loads fonts from Google Fonts and the Google Analytics script, and sends usage events to Mixpanel's servers in the European Union, which means your browser shares your IP address with Google and Mixpanel when a page opens. Google's and Mixpanel's own privacy policies apply to those requests. Briefs sent from the form pass through EmailJS, whose own privacy policy applies to that delivery. Email you send us is also handled by your and our email providers."],
      ['Keeping and deleting information', 'We keep project emails only as long as we need them for the work and our records. You can ask us to access, correct or delete your information at any time.'],
      ['Changes', 'We may update this policy from time to time. The date at the top of this page shows the latest version.'],
      ['Contact', <>For any privacy request, write to {mail}</>],
    ],
  },
}

export default function Legal({ page }) {
  const { title, accent, intro, sections, updated } = PAGES[page]
  return (
    <>
      <div className="grain" aria-hidden="true"></div>
      <Nav />
      <section id="legal">
        <div className="gut rail">
          <article className="legal">
            <h1 className="sec-h nw one">{title} <span className="ser ser-in">{accent}</span></h1>
            <p className="legal-date">Last updated: {updated}</p>
            <p>{intro}</p>
            {sections.map(([heading, body]) => (
              <React.Fragment key={heading}>
                <h2>{heading}</h2>
                <p>{body}</p>
              </React.Fragment>
            ))}
          </article>
        </div>
        <Footer />
      </section>
    </>
  )
}
