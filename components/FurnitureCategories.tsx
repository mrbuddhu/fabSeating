'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { SiteCategory } from '@/lib/siteSections'

export function FurnitureCategories({
  categories,
  eyebrow = 'Explore',
  title = 'All Categories',
  description = 'Custom furniture and furnishings for homes, offices and hospitality spaces.',
}: {
  categories: SiteCategory[]
  eyebrow?: string
  title?: string
  description?: string
}) {
  const collection = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false })
  const [dragging, setDragging] = useState(false)

  // Mouse users can grab and drag the row, like swiping on a phone.
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !collection.current) return
    drag.current = { active: true, startX: event.clientX, startLeft: collection.current.scrollLeft, moved: false }
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state.active || !collection.current) return
    const distance = event.clientX - state.startX
    if (!state.moved && Math.abs(distance) > 6) {
      state.moved = true
      setDragging(true)
    }
    if (state.moved) collection.current.scrollLeft = state.startLeft - distance
  }
  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    setDragging(false)
  }
  const onClickCapture = (event: React.MouseEvent) => {
    if (drag.current.moved) {
      event.preventDefault()
      event.stopPropagation()
      drag.current.moved = false
    }
  }

  const move = (direction: number) => collection.current?.scrollBy({ left: direction * collection.current.clientWidth * 0.8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

  useEffect(() => {
    const focusCategory = () => {
      const id = window.location.hash.replace('#', '')
      if (!id.startsWith('category-')) return
      const item = document.getElementById(id)
      if (!item) return
      item.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
        inline: 'center',
      })
    }
    focusCategory()
    window.addEventListener('hashchange', focusCategory)
    return () => window.removeEventListener('hashchange', focusCategory)
  }, [categories])
  return (
    <section id="solutions" className="scroll-mt-32 bg-white py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-10 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-700">{eyebrow}</span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-primary-950 md:text-4xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">{description}</p>
        </div>
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex justify-end gap-2">
            <button type="button" onClick={() => move(-1)} aria-label="Previous furniture categories" aria-controls="furniture-collection" className="flex h-11 w-11 items-center justify-center rounded-full border border-primary-200 text-xl text-primary-950 hover:bg-primary-50">←</button>
            <button type="button" onClick={() => move(1)} aria-label="Next furniture categories" aria-controls="furniture-collection" className="flex h-11 w-11 items-center justify-center rounded-full border border-primary-200 text-xl text-primary-950 hover:bg-primary-50">→</button>
          </div>
          <div
            ref={collection}
            id="furniture-collection"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
              if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            onClickCapture={onClickCapture}
            onDragStart={(event) => event.preventDefault()}
            className={`no-scrollbar flex gap-8 overflow-x-auto overflow-y-hidden py-2 md:gap-12 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] ${dragging ? 'cursor-grabbing select-none' : 'snap-x snap-mandatory md:cursor-grab'}`}
            aria-label="Furniture categories"
          >
            {categories.map((category) => (
              <Link id={`category-${category.slug}`} key={category.slug} href={`/category/${category.slug}`} className="group w-48 shrink-0 snap-start scroll-mt-36 text-center md:w-60">
                <div className="relative aspect-square rounded-full border-[3px] border-primary-400">
                  <div className="absolute inset-3 overflow-hidden rounded-full bg-white transition-all duration-500 ease-out group-hover:inset-[3px] motion-reduce:transition-none">
                    {category.cover ? (
                      <Image src={category.cover} alt={category.title} fill sizes="(max-width:768px) 192px, 240px" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none" draggable={false} />
                    ) : (
                      <div className="flex h-full items-center justify-center p-6 font-serif text-xl text-primary-800">{category.title}</div>
                    )}
                  </div>
                </div>
                <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-primary-950 transition-colors duration-300 group-hover:text-primary-600">{category.title}</h3>
                <span aria-hidden className="mx-auto mt-2 block h-0.5 w-8 origin-center scale-x-0 rounded-full bg-primary-400 transition-transform duration-500 group-hover:scale-x-100" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
