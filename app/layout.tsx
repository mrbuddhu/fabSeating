import { SITE_URL } from '@/lib/siteUrl'
import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Montserrat } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Analytics } from '@/components/Analytics'
import { StickyBookCTA } from '@/components/StickyBookCTA'
import { ExperienceStrip } from '@/components/ExperienceStrip'
import { PWARegister } from '@/components/PWARegister'
import { getFooterBanner, getHomePageContent, getSiteSettings } from '@/lib/sanity/queries'
import { getSiteSections } from '@/lib/siteSections'
import { CONTACT, filled } from '@/lib/siteContent'
import { urlFor } from '@/lib/sanity/client'
import { generateSEOMetadata } from '@/components/SEOHead'
import { SiteContactProvider } from '@/components/SiteContactProvider'
import { MotionProvider } from '@/components/MotionProvider'
import { ScrollProgress } from '@/components/ScrollProgress'

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
  weight: ['400', '500', '600', '700', '800', '900'],
  preload: true,
  adjustFontFallback: true,
})

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  preload: true,
  adjustFontFallback: true,
})

const defaultTitle = 'Fab Seating | Premium Furniture & Furnishings'
const defaultDescription = 'Fab Seating designs, manufactures, and curates premium furniture and furnishings for homes, offices, and hospitality spaces in Chennai since 2001.'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const title = filled(settings.seoTitle, defaultTitle)
  const description = filled(settings.seoDescription, defaultDescription)
  const seo = generateSEOMetadata({ title, description, image: settings.seoImage || undefined, path: '' })
  return {
    ...seo,
    title: { default: title, template: '%s | Fab Seating' },
    metadataBase: new URL(SITE_URL),
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/logo.png', type: 'image/png', sizes: '512x512' },
      { url: '/logo.png', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Fab Seating',
  },
  }
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, themeColor: '#2a2520' }

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, home, sections, banner] = await Promise.all([
    getSiteSettings(),
    getHomePageContent(),
    getSiteSections(),
    getFooterBanner(),
  ])
  const exploreSlugs = [
    { slug: 'sofas', label: 'Sofas' },
    { slug: 'dining-furniture', label: 'Dining Furniture' },
    { slug: 'chairs-recliners', label: 'Chairs & Recliners' },
  ]
  const exploreLinks = [
    ...exploreSlugs.map((item) => {
      const category = sections.categories.find((entry) => entry.slug === item.slug)
      return { href: `/category/${item.slug}`, label: category?.title || item.label }
    }),
    { href: '/#solutions', label: filled(home?.exploreIntro?.title, 'All Categories'), arrow: true as const },
  ]
  const contact = settings.contact || CONTACT
  const logoBuilder = settings?.logo ? urlFor(settings.logo as any) : null
  const logoUrl = logoBuilder ? logoBuilder.width(440).fit('max').url() : null
  const experienceImage = banner?.image?.asset ? banner.image : home?.experience?.image
  const experienceBuilder = experienceImage ? urlFor(experienceImage) : null
  const experienceSrc = experienceBuilder ? experienceBuilder.width(1800).height(700).fit('crop').url() : undefined
  const bannerTitles = (banner?.items || []).map((item) => item.title || '').filter(Boolean)
  const experienceTitles = bannerTitles.length
    ? bannerTitles
    : (home?.experience?.items || []).map((item: { title?: string }) => item.title || '').filter(Boolean)

  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} luxury-scrollbar`}>
      <body className="font-sans antialiased luxury-scrollbar">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary-950 focus:text-primary-50 focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary-50 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        <PWARegister />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FurnitureStore',
              name: 'Fab Seating',
              description: filled(settings.seoDescription, defaultDescription),
              url: SITE_URL,
              telephone: contact.phoneTel,
              email: contact.email,
              image: SITE_URL + '/logo.png',
              address: { '@type': 'PostalAddress', streetAddress: contact.addressLine, addressLocality: 'Chennai', addressRegion: 'Tamil Nadu', postalCode: '600010', addressCountry: 'IN' },
              hasMap: contact.mapsUrl,
              areaServed: 'India',
              foundingDate: '2001',
              sameAs: [contact.instagram, contact.youtube].filter(Boolean),
            }).replace(/</g, '\\u003c'),
          }}
        />
        <SiteContactProvider value={contact} labels={settings.labels}>
        <MotionProvider>
        <ScrollProgress />
        <Header logoUrl={logoUrl} exploreLinks={exploreLinks} announcement={settings.announcement} labels={settings.labels} />
        <main id="main-content">{children}</main>
        <ExperienceStrip imageSrc={experienceSrc} imageAlt={experienceImage?.alt} titles={experienceTitles} />
        <StickyBookCTA />
        <Footer logoUrl={logoUrl} contact={contact} labels={settings.labels} siteName={settings.siteName} />
        </MotionProvider>
        </SiteContactProvider>
        <Analytics />
      </body>
    </html>
  )
}

