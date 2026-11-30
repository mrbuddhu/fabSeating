import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { generateSEOMetadata } from '@/components/SEOHead'
import { BlogPostRenderer } from '@/app/blog/_components/BlogPostRenderer'
import { SanityBlogPostView } from '@/app/blog/_components/SanityBlogPostView'
import { BLOG_POSTS, getBlogPostBySlug as getStaticBlogPostBySlug } from '@/lib/blog/posts'
import { getBlogPosts, getBlogPostBySlug as getSanityBlogPostBySlug } from '@/lib/sanity/queries'
import { urlFor } from '@/lib/sanity/client'
import { SITE_URL } from '@/lib/siteUrl'
import type { BlogPost } from '@/types'

export async function generateStaticParams() {
  const staticSlugs = BLOG_POSTS.map((p) => ({ slug: p.slug }))
  let sanitySlugs: { slug: string }[] = []
  try {
    const sanityPosts = await getBlogPosts()
    sanitySlugs = sanityPosts.map((p) => ({ slug: p.slug.current }))
  } catch {
    // Sanity not configured or fetch failed
  }
  return [...staticSlugs, ...sanitySlugs]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const sanityPost = await getSanityBlogPostBySlug(slug)
  if (sanityPost)
    return generateSEOMetadata({
      seo: sanityPost.seo,
      title: sanityPost.title,
      description: sanityPost.excerpt ?? undefined,
      image: sanityPost.featuredImage,
      path: `/blog/${sanityPost.slug.current}`,
      article: { publishedTime: sanityPost.publishedAt, modifiedTime: sanityPost._updatedAt },
    })
  const staticPost = getStaticBlogPostBySlug(slug)
  if (staticPost)
    return generateSEOMetadata({
      title: staticPost.title,
      description: staticPost.description,
      path: `/blog/${staticPost.slug}`,
      article: {},
    })
  return {}
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const sanityPost = await getSanityBlogPostBySlug(slug)
  if (sanityPost)
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(sanityPost) }} />
        <SanityBlogPostView post={sanityPost} />
      </>
    )
  const staticPost = getStaticBlogPostBySlug(slug)
  if (staticPost) return <BlogPostRenderer slug={slug} />
  notFound()
}


// Article markup lets Google show the post as an article with its date and picture.
function articleJsonLd(post: BlogPost) {
  const url = `${SITE_URL}/blog/${post.slug.current}`
  const image = post.seo?.image?.asset ? post.seo.image : post.featuredImage?.asset ? post.featuredImage : undefined
  const imageUrl = image ? urlFor(image)?.width(1200).url() : undefined
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt || undefined,
    image: imageUrl ? [imageUrl] : undefined,
    datePublished: post.publishedAt || undefined,
    dateModified: post._updatedAt || post.publishedAt || undefined,
    author: { '@type': post.author?.name ? 'Person' : 'Organization', name: post.author?.name || 'Fab Seating' },
    publisher: { '@type': 'Organization', name: 'Fab Seating', logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: url,
  }).replace(/</g, '\\u003c')
}
