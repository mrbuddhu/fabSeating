/**
 * Moves the 5 original journal articles (public/blog/*.html) into Sanity as
 * Blog Post documents that use the Journal layout, so the client can edit them
 * and Google can read them on their real /blog/<slug> pages.
 *
 * Usage:
 *   node scripts/migrate-original-blog-posts.cjs            # dry run: prints what it would create
 *   node scripts/migrate-original-blog-posts.cjs --commit   # creates the posts in Sanity
 *   node scripts/migrate-original-blog-posts.cjs --ndjson posts.ndjson
 *     # writes the posts to a file instead, for:
 *     # cd sanity/fabseating-website && npx sanity dataset import ../../posts.ndjson production --missing
 *
 * Needs SANITY_API_WRITE_TOKEN (Editor role) in .env.local for --commit.
 * --ndjson needs no token; the import uses your Sanity CLI login.
 * Safe to re-run: a post whose slug already exists in Sanity is skipped, so
 * edits made in the Studio are never overwritten. The words are copied as they
 * are; the hero images already uploaded under Article Images are reused.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { parse } = require('node-html-parser')
const { createClient } = require('@sanity/client')

const root = path.join(__dirname, '..')
const envFile = path.join(root, '.env.local')
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const COMMIT = process.argv.includes('--commit')
const ndjsonIndex = process.argv.indexOf('--ndjson')
const NDJSON = ndjsonIndex > -1 ? process.argv[ndjsonIndex + 1] : null
const ndjsonLines = []
const token = process.env.SANITY_API_WRITE_TOKEN
if (COMMIT && !token) {
  console.error('SANITY_API_WRITE_TOKEN is missing from .env.local. Nothing was written.')
  process.exit(1)
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'n59kaaxb',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token,
})

// The listing details live in lib/blog/posts.ts. Read them from that file so there is one source.
function readListing() {
  const src = fs.readFileSync(path.join(root, 'lib', 'blog', 'posts.ts'), 'utf8')
  const body = src.slice(src.indexOf('['), src.lastIndexOf(']') + 1)
  // The array is plain object literals, so it evaluates as JavaScript once the types are gone.
  return Function(`return ${body}`)()
}

const key = () => crypto.randomBytes(6).toString('hex')
const decode = (text) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
const clean = (text) => decode(text).replace(/\s+/g, ' ').trim()

// Turns the inline content of a <p> or <li> into Portable Text spans with bold, italic, and links.
function spansOf(node, marks = [], markDefs = []) {
  const spans = []
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      const text = decode(child.rawText).replace(/\s+/g, ' ')
      if (text) spans.push({ _type: 'span', _key: key(), text, marks: [...marks] })
      continue
    }
    const tag = (child.rawTagName || '').toLowerCase()
    if (tag === 'br') {
      spans.push({ _type: 'span', _key: key(), text: '\n', marks: [...marks] })
    } else if (tag === 'strong' || tag === 'b') {
      spans.push(...spansOf(child, [...marks, 'strong'], markDefs))
    } else if (tag === 'em' || tag === 'i') {
      spans.push(...spansOf(child, [...marks, 'em'], markDefs))
    } else if (tag === 'a') {
      const def = { _type: 'link', _key: key(), href: child.getAttribute('href') }
      markDefs.push(def)
      spans.push(...spansOf(child, [...marks, def._key], markDefs))
    } else {
      spans.push(...spansOf(child, marks, markDefs))
    }
  }
  return spans
}

function block(node, extra = {}) {
  const markDefs = []
  const children = spansOf(node, [], markDefs)
  if (children.length) {
    children[0].text = children[0].text.replace(/^\s+/, '')
    children[children.length - 1].text = children[children.length - 1].text.replace(/\s+$/, '')
  }
  return { _type: 'block', _key: key(), style: 'normal', markDefs, children: children.filter((c) => c.text), ...extra }
}

// Paragraphs, lists, highlight boxes, and tables, in page order.
function bodyOf(nodes) {
  const out = []
  for (const node of nodes) {
    if (node.nodeType !== 1) continue
    const tag = node.rawTagName.toLowerCase()
    const cls = node.getAttribute('class') || ''
    if (tag === 'p') out.push(block(node))
    else if (tag === 'ul' || tag === 'ol') {
      for (const li of node.querySelectorAll('li')) out.push(block(li, { listItem: tag === 'ul' ? 'bullet' : 'number', level: 1 }))
    } else if (cls.includes('trend-highlight')) out.push({ _type: 'callout', _key: key(), text: clean(node.text) })
    else if (cls.includes('table-scroll') || tag === 'table') {
      const rows = node.querySelectorAll('tr').map((tr) => ({
        _type: 'tableRow',
        _key: key(),
        cells: tr.querySelectorAll('th,td').map((cell) => clean(cell.text)),
      }))
      out.push({ _type: 'journalTable', _key: key(), rows })
    } else if (tag === 'h2' || tag === 'h3') out.push(block(node, { style: tag }))
    else if (node.text.trim()) throw new Error(`Unhandled element <${tag} class="${cls}">`)
  }
  return out
}

function toDocument(listing, html, media, order) {
  const doc = parse(html)
  const q = (sel) => doc.querySelector(sel)
  const sections = doc.querySelectorAll('article.trend-item').map((item) => ({
    _type: 'journalSection',
    _key: key(),
    number: clean(item.querySelector('.trend-num').text),
    title: clean(item.querySelector('.trend-header h2').text),
    tags: item.querySelectorAll('.tag').map((t) => clean(t.text)),
    body: bodyOf(item.childNodes.filter((n) => n.nodeType === 1 && !/trend-header|tag-row/.test(n.getAttribute('class') || ''))),
  }))
  const summary = q('.summary-box')
  const cta = q('.cta-section')
  const author = q('.author-card')
  const img = q('.hero-img img')
  const [month, year] = listing.date.split(' ')
  const monthIndex = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(month)
  // Only the month is known. The minute keeps the original list order among posts from the same month.
  const publishedAt = new Date(Date.UTC(Number(year), monthIndex, 1, 0, order)).toISOString()

  const imageField = (image) =>
    image?.asset?._ref ? { _type: 'image', asset: { _type: 'reference', _ref: image.asset._ref }, alt: image.alt || img?.getAttribute('alt') || listing.title } : undefined

  return {
    _id: `blogPost-${listing.slug}`,
    _type: 'blogPost',
    title: listing.title,
    slug: { _type: 'slug', current: listing.slug },
    useJournalLayout: true,
    heroTag: clean(q('.hero-tag').text),
    byline: clean(q('.hero-byline').text),
    featuredImage: imageField(media?.image),
    thumbnail: imageField(media?.thumbnail),
    intro: bodyOf(q('.intro-block').childNodes),
    sections,
    summaryTitle: clean(summary.querySelector('h2').text),
    summaryBody: bodyOf(summary.childNodes.filter((n) => (n.rawTagName || '').toLowerCase() !== 'h2')),
    authorTitle: author ? clean(author.querySelector('h3').text) : undefined,
    authorBio: author ? clean(author.querySelector('p').text) : undefined,
    ctaEyebrow: clean(cta.querySelector('.small-label').text),
    ctaHeading: clean(cta.querySelector('h2').text),
    ctaDescription: clean(cta.querySelector('p:not(.small-label)').text),
    ctaButtonLabel: clean(cta.querySelector('a').text),
    ctaButtonLink: cta.querySelector('a').getAttribute('href'),
    excerpt: listing.description,
    category: listing.category,
    readTime: listing.readTime,
    publishedAt,
  }
}

async function main() {
  const listings = readListing()
  const media = await client.fetch('*[_type == "articleMedia"]{ slug, image, thumbnail }')
  const existing = new Set(await client.fetch('*[_type == "blogPost"].slug.current'))
  const mediaBySlug = new Map(media.map((m) => [m.slug, m]))

  for (const [order, listing] of listings.entries()) {
    const html = fs.readFileSync(path.join(root, 'public', 'blog', listing.htmlFile), 'utf8')
    const doc = toDocument(listing, html, mediaBySlug.get(listing.slug), order)
    const words = JSON.stringify(doc).length
    const summary = `${listing.slug}: ${doc.sections.length} sections, ${doc.intro.length} intro paragraphs, hero image ${doc.featuredImage ? 'reused' : 'MISSING'}`
    if (existing.has(listing.slug)) {
      console.log(`skip    ${summary} (already in Sanity)`)
      continue
    }
    if (NDJSON) {
      ndjsonLines.push(JSON.stringify(doc))
      console.log(`queued  ${summary}`)
      continue
    }
    if (!COMMIT) {
      console.log(`would create ${summary}, ${words} bytes`)
      if (process.argv.includes('--print')) console.log(JSON.stringify(doc, null, 2))
      continue
    }
    await client.createIfNotExists(doc)
    console.log(`created ${summary}`)
  }
  if (NDJSON) {
    fs.writeFileSync(NDJSON, ndjsonLines.join('\n') + '\n')
    console.log(`\nWrote ${ndjsonLines.length} posts to ${NDJSON}`)
  } else if (!COMMIT) console.log('\nDry run only. Add --commit to create the posts.')
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
