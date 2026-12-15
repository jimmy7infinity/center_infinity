import type { ReactNode } from 'react'

type CtaLinkProps = {
  href: string
  children: ReactNode
  /** Opens off-site. CV and in-page hashes stay in this tab. */
  external?: boolean
  variant?: 'solid' | 'quiet'
  /** Already aria-hidden. Drawn at the ink-cta icon size. */
  icon: ReactNode
  iconPosition?: 'leading' | 'trailing'
}

/** One tap target for the cover, the project cards, and contact. */
export function CtaLink({
  href,
  children,
  external = false,
  variant = 'solid',
  icon,
  iconPosition = 'trailing',
}: CtaLinkProps) {
  return (
    <a
      className={variant === 'solid' ? 'ink-cta' : 'ink-cta ink-cta--quiet'}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {iconPosition === 'leading' ? icon : null}
      {children}
      {iconPosition === 'trailing' ? icon : null}
    </a>
  )
}
