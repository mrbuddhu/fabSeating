import type { Metadata } from 'next'
import { generateSEOMetadata } from '@/components/SEOHead'
import { getSiteSettings, type PageSeoOverride } from '@/lib/sanity/queries'
import type { SanityImage } from '@/types'

// A page's own Search listing wins. If it is empty, the matching row in
// Site Settings > Search listing for a single page is used, then the code defaults.
export async function metadataForPath(
  path: string,
  title: string,
  description: string,
  seo?: PageSeoOverride | null,
  image?: SanityImage,
): Promise<Metadata> {
  const settings = await getSiteSettings()
  const fromSettings = settings.pageSeo.find((item) => item.path?.trim().replace(/\/+$/, '') === path)
  const chosen = seo?.title || seo?.description || seo?.image?.asset || seo?.noIndex ? seo : fromSettings
  return generateSEOMetadata({
    seo: chosen || undefined,
    title,
    description,
    image,
    path,
  })
}
