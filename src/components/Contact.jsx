import { useState } from 'react'
import { profile } from '../data/profile.js'
import ResumeButton from './ResumeButton.jsx'

function ContactLink({ label, href }) {
  if (!href) return null
  return (
    <li>
      <strong>{label}</strong>
      <a href={href}>{href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>
    </li>
  )
}

export default function Contact() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const connected = Boolean(profile.formEndpoint)

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!connected) {
      setStatus('Nothing was sent, because this form isn’t connected yet.')
      return
    }
    // The private preview blocks outside connections, so say so there.
    if (import.meta.env.VITE_PREVIEW === '1') {
      setStatus('Nothing was sent. The form works on the live site, not in this preview.')
      return
    }
    setSending(true)
    setStatus('')
    try {
      const reply = await fetch(profile.formEndpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!reply.ok) throw new Error(String(reply.status))
      form.reset()
      setStatus('Thank you. Your message was sent, and I’ll contact you soon.')
    } catch {
      setStatus('The message wasn’t sent. Check your connection and try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="wrap contact-grid">
        <div>
          <h2>Let’s talk about the work you need done</h2>
          <p>
            I’m looking for a full-time job in Canada, in software development, business systems,
            automation, Excel, sales and estimating, or data analytics. If that sounds like your team, fill in
            the form and I’ll contact you.
          </p>
          <ul className="links">
            <ContactLink label="LinkedIn" href={profile.linkedin} />
            <ContactLink label="GitHub" href={profile.github} />
            <li><strong>Location</strong><span>{profile.location}</span></li>
          </ul>
          <ResumeButton className="button" />
        </div>

        <form onSubmit={send}>
          {!connected && (
            <p className="setup">
              <strong>Setup needed:</strong> create a form at formspree.io, then paste its address
              into <code>formEndpoint</code> in <code>src/data/profile.js</code>. This note then disappears.
            </p>
          )}
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" autoComplete="name" required />
          <label htmlFor="contact-email">Your email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="contact-company">Company <small>(optional)</small></label>
          <input id="contact-company" name="company" autoComplete="organization" />
          <label htmlFor="contact-phone">Phone <small>(optional)</small></label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="5" required />
          <input className="trap" name="_gotcha" tabIndex="-1" autoComplete="off" aria-hidden="true" />
          <button className="button solid" type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Send message'}
          </button>
          <p className="form-status" role="status">{status}</p>
        </form>
      </div>
    </section>
  )
}
