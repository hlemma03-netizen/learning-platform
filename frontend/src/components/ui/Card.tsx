import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <section
      className={`ui-surface p-6 ${className}`.trim()}
    >
      {children}
    </section>
  )
}
