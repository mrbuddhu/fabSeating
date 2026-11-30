import { SITE_URL } from '@/lib/siteUrl'
import type { Metadata } from 'next'
import type { SEO, SanityImage } from '@/types'
import { urlFor } from '@/lib/sanity/client'

interface SEOHeadProps {
  seo?: SEO
  title?: string
  description?: string
  image?: SanityImage
  // A plain picture address (site path or full URL), used when no Sanity image is set.
  imageSrc?: string
  path?: string
  noIndex?: boolean
  // Articles get og:type "article" and their dates, so shares and Google read them as posts.
  article?: { publishedTime?: string; modifiedTime?: string }
}

export function generateSEOMetadata({
  seo,
  title,
  description,
  image,
  imageSrc,
  path = '',
  noIndex = false,
  article,
}: SEOHeadProps): Metadata {
  const fullUrl = `${SITE_URL}${path}`

  const metaTitle = seo?.title || title || 'Fab Seating | Premium Furniture'
  const metaDescription = seo?.description || description || 'Premium furniture crafted with excellence and attention to detail.'
  // An image field that was opened but never filled has no asset, so fall through to the next one.
  const metaImage = seo?.image?.asset ? seo.image : image?.asset ? image : undefined
  const fallbackSrc = imageSrc ? (imageSrc.startsWith('http') ? imageSrc : `${SITE_URL}${imageSrc.startsWith('/') ? '' : '/'}${imageSrc}`) : undefined
  const imageUrl = (metaImage && urlFor(metaImage)?.width(1200).height(630).url()) || fallbackSrc || `${SITE_URL}/logo.png`
  const images = [{ url: imageUrl, width: 1200, height: 630, alt: metaTitle }]
  const shared = { title: metaTitle, description: metaDescription, url: fullUrl, siteName: 'Fab Seating', images, locale: 'en_IN' }

  return {
    title: metaTitle,
    description: metaDescription,
    robots: noIndex || seo?.noIndex ? 'noindex,nofollow' : 'index,follow',
    openGraph: article
      ? { ...shared, type: 'article', publishedTime: article.publishedTime, modifiedTime: article.modifiedTime }
      : { ...shared, type: 'website' },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [imageUrl],
    },
    alternates: {
      canonical: fullUrl,
    },
  }
}
