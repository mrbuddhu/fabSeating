import Link from 'next/link'
import Image from 'next/image'
import { Container } from './Container'
import { LABELS, type SiteContact, type SiteLabels } from '@/lib/siteContent'

export function Footer({ logoUrl, contact, labels = LABELS, siteName = 'Fab Seating' }: { logoUrl?: string | null; contact: SiteContact; labels?: SiteLabels; siteName?: string }) {
  const footerLinks = {
    company: [
      { href: '/blog', label: labels.footerBlog },
      { href: '/legals', label: labels.footerLegals },
      { href: '/policies', label: labels.footerPolicies },
    ],
    products: [
      { href: '/catalogues', label: labels.menuCatalogues },
      { href: '/#solutions', label: labels.menuExplore },
      { href: '/projects', label: labels.menuGallery },
    ],
    support: [
      { href: '/contact', label: labels.menuContact },
      { href: `mailto:${contact.email}`, label: contact.email },
      { href: `tel:${contact.phoneTel}`, label: contact.phoneDisplay },
      { href: contact.mapsUrl, label: labels.footerMaps },
    ],
  }
  const currentYear = new Date().getFullYear()

  return (
    <footer className="grainy-gradient text-primary-100 mt-4 mx-4 md:mx-6 lg:mx-8 mb-[8px] rounded-3xl overflow-hidden shadow-[0_18px_50px_rgba(0,0,0,0.18)] relative">
      <Container>
        <div className="py-10 md:py-12 grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-x-6 gap-y-8 md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3">
              <Image src={logoUrl || '/logo.png'} alt="Fab Seating logo" width={440} height={128} className="h-16 md:h-20 w-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]" />
            </div>
            <p className="text-primary-200 text-sm leading-relaxed mb-4 max-w-xs">
              {contact.footerBlurb}
            </p>
            <div className="flex items-center gap-3">
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-900/60 text-primary-50 shadow-[0_10px_25px_rgba(15,23,42,0.6)] hover:shadow-[0_16px_40px_rgba(15,23,42,0.75)] hover:-translate-y-0.5 hover:bg-primary-50 hover:text-primary-900 transition-all duration-300 backdrop-blur-sm"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                >
                  <path
                    fill="currentColor"
                    d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3Zm0 7.7A3 3 0 1 1 15 12a3 3 0 0 1-3 3Zm4.9-7.9a1.1 1.1 0 1 1-1.1-1.1 1.1 1.1 0 0 1 1.1 1.1Z"
                  />
                  <path
                    fill="currentColor"
                    d="M17.9 3.1H6.1A3 3 0 0 0 3.1 6.1v11.8a3 3 0 0 0 3 3h11.8a3 3 0 0 0 3-3V6.1a3 3 0 0 0-3-3Zm1.8 14.8a1.8 1.8 0 0 1-1.8 1.8H6.1a1.8 1.8 0 0 1-1.8-1.8V6.1a1.8 1.8 0 0 1 1.8-1.8h11.8a1.8 1.8 0 0 1 1.8 1.8Z"
                  />
                </svg>
              </a>
              <a
                href={contact.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-900/60 text-primary-50 shadow-[0_10px_25px_rgba(15,23,42,0.6)] hover:shadow-[0_16px_40px_rgba(15,23,42,0.75)] hover:-translate-y-0.5 hover:bg-primary-50 hover:text-primary-900 transition-all duration-300 backdrop-blur-sm"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                >
                  <path
                    fill="currentColor"
                    d="M21.8 8.001a2.75 2.75 0 0 0-1.93-1.94C18.25 5.5 12 5.5 12 5.5s-6.25 0-7.87.561A2.75 2.75 0 0 0 2.2 8.001 28.6 28.6 0 0 0 1.64 12a28.6 28.6 0 0 0 .56 3.999 2.75 2.75 0 0 0 1.93 1.94C5.75 18.5 12 18.5 12 18.5s6.25 0 7.87-.561a2.75 2.75 0 0 0 1.93-1.94A28.6 28.6 0 0 0 22.36 12a28.6 28.6 0 0 0-.56-3.999Z"
                  />
                  <path
                    fill="#0f172a"
                    d="M10 9.75v4.5L14.5 12Z"
                  />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-xs uppercase tracking-[0.14em] text-primary-50">{labels.footerCompany}</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-primary-200 hover:text-primary-50 text-sm transition-colors break-words"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-xs uppercase tracking-[0.14em] text-primary-50">{labels.footerProducts}</h4>
            <ul className="space-y-2">
              {footerLinks.products.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-primary-200 hover:text-primary-50 text-sm transition-colors break-words"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h4 className="font-semibold mb-3 text-xs uppercase tracking-[0.14em] text-primary-50">{labels.footerSupport}</h4>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-primary-200 hover:text-primary-50 text-sm transition-colors break-words"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-800 py-4 text-center text-xs text-primary-400">
          <p className="text-xs md:text-xs leading-normal">&copy; {currentYear} {siteName}. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  )
}

