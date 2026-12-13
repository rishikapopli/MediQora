import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

const ease = [0.2, 0.7, 0.2, 1] as const

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay, ease }}>
      {children}
    </motion.div>
  )
}

/** A headline line that rises out of its own baseline. */
export function Line({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className={`block ${className}`} initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.95, delay, ease }}>
        {children}
      </motion.span>
    </span>
  )
}
