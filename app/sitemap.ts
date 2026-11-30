import { SITE_URL } from '@/lib/siteUrl'
import { MetadataRoute } from 'next'
import { getCaseStudies, getProjects, getBlogPosts, getSiteSettings } from '@/lib/sanity/queries'
import { BLOG_POSTS } from '@/lib/blog/posts'
import { getSiteSections } from '@/lib/siteSections'

type Entry = { path: string; lastModified?: string; noIndex?: boolean }

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [studies, sections, projects, posts, settings] = await Promise.all([
    getCaseStudies(),
    getSiteSections(),
    getProjects(),
    getBlogPosts(),
    getSiteSettings(),
  ])

  // Pages ticked "Hide from search engines" in Site Settings stay out of the sitemap too.
  const hiddenPaths = new Set(
    settings.pageSeo.filter((item) => item.noIndex && item.path).map((item) => item.path!.trim().replace(/\/+$/, '')),
  )
  const sanityPostSlugs = new Set(posts.map((post) => post.slug.current))

  const entries: Entry[] = [
    { path: '' },
    { path: '/projects' },
    ...projects.map((p) => ({ path: `/projects/${p.slug.current}`, lastModified: p._updatedAt, noIndex: p.seo?.noIndex })),
    { path: '/blog' },
    ...posts.map((p) => ({ path: `/blog/${p.slug.current}`, lastModified: p._updatedAt, noIndex: p.seo?.noIndex })),
    ...BLOG_POSTS.filter((p) => !sanityPostSlugs.has(p.slug)).map((p) => ({ path: `/blog/${p.slug}` })),
    { path: '/case-studies' },
    ...studies.map((s) => ({ path: `/case-studies/${s.slug.current}`, lastModified: s._updatedAt, noIndex: s.seo?.noIndex })),
    { path: '/contact' },
    { path: '/catalogues' },
    { path: '/policies' },
    { path: '/legals' },
    { path: '/solutions/residential' },
    { path: '/solutions/office' },
    { path: '/solutions/hospitality' },
    ...sections.categories.map((c) => ({ path: `/category/${c.slug}` })),
  ]

  // Only Sanity documents carry a real edit date. Other pages leave it out
  // rather than claiming they changed on every request.
  return entries
    .filter((e) => !e.noIndex && !hiddenPaths.has(e.path))
    .map((e) => ({
      url: `${SITE_URL}${e.path}`,
      ...(e.lastModified ? { lastModified: e.lastModified } : {}),
      changeFrequency: 'weekly' as const,
      priority: e.path === '' ? 1 : 0.8,
    }))
}
