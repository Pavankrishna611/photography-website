import { useEffect, useState } from 'react'
import { buildWhatsAppLink } from '../content/enquiry'
import { useLiveContent } from '../lib/contentStore'

const FALLBACK_GREETING =
  'Hello Justin Dev Photography, I would love to enquire about capturing our celebration.'

function WhatsAppMessageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d="M12 3.6a8.2 8.2 0 0 0-7 12.5L4 20.4l4.5-1a8.2 8.2 0 1 0 3.5-15.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 8.6c.2-.4.4-.4.6-.4h.4c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.4.7 1.1 1.4 1.9 1.8.3.2.5.1.6 0l.5-.6c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .5-.2 1.2-.6 1.5-.4.3-.9.4-1.5.4-1 0-2.6-.5-4.1-1.9-1.4-1.3-2.1-2.8-2.2-3.8 0-.6.1-1.1.3-1.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

/**
 * Floating WhatsApp enquiry button styled in the site's deep-espresso and
 * antique-gold palette. Hidden during the opening courtyard & water drop, then
 * fades smoothly into view right after the drop falls (scroll >= 85% of viewport
 * height). Opens WhatsApp once a real number is set in src/content/enquiry.ts;
 * otherwise scrolls smoothly to the Enquiry section (#enquiry).
 */
export function WhatsAppFloat({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const { settings } = useLiveContent()
  const [visible, setVisible] = useState(alwaysVisible)

  useEffect(() => {
    if (alwaysVisible) {
      setVisible(true)
      return
    }
    const update = () => {
      // Water drop impact occurs around raw scroll ~0.34 on the 340svh track (~82svh scrolled).
      const threshold = window.innerHeight * 0.85
      setVisible(window.scrollY >= threshold)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [alwaysVisible])

  const waHref = buildWhatsAppLink(settings.whatsappNumber, FALLBACK_GREETING)

  const handleFallbackClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (waHref) return
    const target = document.getElementById('enquiry')
    if (!target) return
    event.preventDefault()
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <a
      href={waHref ?? '#enquiry'}
      target={waHref ? '_blank' : undefined}
      rel={waHref ? 'noopener noreferrer' : undefined}
      onClick={handleFallbackClick}
      className={`wa-fab${visible ? ' is-visible' : ''}`}
      aria-label="WhatsApp Enquiry"
      tabIndex={visible ? 0 : -1}
    >
      <span className="wa-fab__label" aria-hidden="true">
        Enquire on WhatsApp
      </span>
      <span className="wa-fab__icon">
        <WhatsAppMessageIcon />
      </span>
    </a>
  )
}
