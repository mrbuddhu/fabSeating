'use client'

import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'

// Visitors who switch on "reduce motion" get the content without the animations.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
