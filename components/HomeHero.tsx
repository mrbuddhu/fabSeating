'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ResponsiveImage } from './ResponsiveImage'
import { LazyVideo } from './LazyVideo'
import { Container } from './Container'
import type { SanityImage } from '@/types'

interface HomeHeroProps {
  data?: {
    title?: string
    subtitle?: string
    image?: SanityImage
    ctaText?: string
    ctaLink?: string
  }
  headline: string
  subheadline?: string
  trustIndicators: string[]
  brands: string[]
  videoUrl?: string
  heroPoster?: string
  heroVideos?: { src?: string; title?: string; poster?: string }[]
}

export function HomeHero({
  data,
  headline,
  subheadline,
  trustIndicators,
  brands,
  videoUrl,
  heroPoster,
  heroVideos = [],
}: HomeHeroProps) {
  const defaultData = {
    title: headline,
    subtitle: subheadline || '',
    ctaText: 'Contact Us',
    ctaLink: '/contact',
  }

  const heroData = { ...defaultData, ...data }
  const fallbackPoster = heroPoster || ''
  

  type HeroSlide = { src?: string; title?: string; poster?: string }
  const slides: HeroSlide[] =
    heroVideos.length > 0
      ? heroVideos
      : videoUrl
      ? [{ src: videoUrl, poster: fallbackPoster }]
      : [{ poster: fallbackPoster }]

  return (
    <section className="relative pt-[6rem] sm:pt-[7rem] md:pt-[7.5rem] lg:pt-[8rem] mt-2 md:mt-4 pb-12 md:pb-16">
      <Container>
        <div className="relative overflow-hidden rounded-[28px] md:rounded-[32px] bg-primary-950 text-primary-50 shadow-[0_30px_90px_rgba(0,0,0,0.2)]">
          <div className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth no-scrollbar">
            {slides.map((slide, idx) => (
              <div
                key={slide.src ?? `fallback-${idx}`}
                className="relative min-w-full snap-start"
              >
                <div className="relative min-h-[70vh] overflow-hidden rounded-[28px] md:rounded-[32px] md:min-h-0 md:h-[calc(100vh-12.5rem)] lg:h-[calc(100vh-13rem)]">
                  <div
                    className="absolute inset-0 hero-drift"
                    style={{
                      backgroundImage: `url(${slide.poster || fallbackPoster})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {slide.src ? (
                      <LazyVideo
                        className="h-full w-full object-cover"
                        src={slide.src}
                        poster={(slide as any).poster || fallbackPoster}
                      />
                    ) : heroData.image ? (
                      <ResponsiveImage
                        image={heroData.image}
                        alt=""
                        fill
                        priority
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/10" />
                  </div>

                  <div className="relative z-10 flex min-h-[70vh] flex-col justify-center px-4 sm:px-6 md:px-10 lg:px-14 py-24 sm:py-28 md:min-h-0 md:h-full md:py-[clamp(1rem,5vh,4rem)]">
                    <div className="w-full max-w-full sm:max-w-4xl md:max-w-5xl lg:max-w-6xl mx-auto space-y-[clamp(1rem,2.6vmin,1.75rem)] p-[clamp(1rem,2.5vmin,2rem)]">
                      <div className="space-y-3 md:space-y-4">
                        <h1
                          className="font-serif text-[clamp(1.6rem,6.4vmin,4rem)] leading-[1.08] font-semibold tracking-[-0.015em] text-white drop-shadow-[0_10px_35px_rgba(0,0,0,0.45)] break-words"
                          style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                        >
                          {heroData.title?.split('\n').map((line, i) => (
                            <span key={i} className="block overflow-hidden pb-[0.08em]">
                              <motion.span
                                className="block"
                                initial={{ opacity: 0, y: '60%' }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1.1, delay: 0.15 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                              >
                                {line}
                              </motion.span>
                            </span>
                          ))}
                        </h1>
                      </div>

                      <motion.div
                        className="flex flex-wrap items-center gap-2 sm:gap-3"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link
                          href="/projects"
                          className="inline-flex items-center justify-center rounded-full bg-primary-50 px-[clamp(1rem,2.4vmin,1.5rem)] py-[clamp(0.625rem,1.5vmin,0.75rem)] text-[clamp(0.75rem,1.7vmin,0.875rem)] font-semibold text-primary-900 shadow-lg shadow-primary-900/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                        >
                          Gallery
                        </Link>
                        {heroData.ctaLink && (
                          <Link
                            href={heroData.ctaLink}
                            className="inline-flex items-center justify-center rounded-full border border-primary-200/40 bg-white/10 px-[clamp(1rem,2.4vmin,1.5rem)] py-[clamp(0.625rem,1.5vmin,0.75rem)] text-[clamp(0.75rem,1.7vmin,0.875rem)] font-semibold text-primary-50 backdrop-blur transition-all duration-300 hover:bg-white/20 hover:-translate-y-1 hover:shadow-xl"
                          >
                            {heroData.ctaText}
                          </Link>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {slides.length === 1 && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-5 hidden flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/70 md:flex"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4, duration: 1 }}
            >
              <span>Scroll</span>
              <span className="relative block h-8 w-px overflow-hidden bg-white/25">
                <span className="hero-scroll-line absolute inset-x-0 top-0 h-1/2 bg-white/90" />
              </span>
            </motion.div>
          )}

          {slides.length > 1 && (
            <div className="pointer-events-none absolute inset-x-4 bottom-6 flex justify-center gap-2 md:inset-x-10">
              {slides.map((_, idx) => (
                <span
                  key={idx}
                  className="h-2 w-2 rounded-full bg-white/40"
                />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
