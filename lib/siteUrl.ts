// The one public address of the site. www is the host the SSL certificate covers,
// so canonicals, the sitemap, and share links all point there.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fabseating.com').replace(/\/+$/, '')
