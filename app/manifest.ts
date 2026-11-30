import { SITE_URL } from '@/lib/siteUrl'
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  const baseUrl = SITE_URL
  
  return {
    name: 'Fab Seating | Premium Furniture',
    short_name: 'Fab Seating',
    description: 'Premium furniture crafted with excellence and attention to detail.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf9f7',
    theme_color: '#2a2520',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/logo.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    categories: ['shopping', 'furniture', 'home'],
    lang: 'en',
    dir: 'ltr',
    scope: '/',
  }
}

