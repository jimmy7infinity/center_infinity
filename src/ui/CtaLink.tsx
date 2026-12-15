import type { ReactNode } from 'react'
import { ArrowIcon } from './icons'

type CtaLinkProps = {
  href: string
  children: ReactNode
  /** Opens off-site. CV and in-page hashes stay in this tab. */
  external?: boolean
  variant?: 'solid' | 'quiet'
}

/** One tap target for the cover, the project cards, and contact. */
export function CtaLink({
  href,
  children,
  external = false,
  variant = 'solid',
}: CtaLinkProps) {
  return (
    <a
      className={variant === 'solid' ? 'ink-cta' : 'ink-cta ink-cta--quiet'}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {children}
      <ArrowIcon className="ink-cta__icon" />
    </a>
  )
}
