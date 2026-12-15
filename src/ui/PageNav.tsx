import { ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from './icons'
import { BEAT_COUNT, LAST_BEAT } from '../lib/beats'
import { goToPage } from '../lib/pages'

/**
 * The panel's footer: where you are, every page as one segment, and the turn.
 * Segments are flat pigment — the filled one is the page on screen.
 */
export function PageNav({
  index,
  titles,
}: {
  index: number
  titles: readonly string[]
}) {
  const atEnd = index === LAST_BEAT
  const atStart = index === 0

  return (
    <nav className="ink-pagenav ink-label pointer-events-auto" aria-label="Pages">
      <button
        type="button"
        className="ink-pagenav__turn ink-pagenav__prev"
        onClick={() => goToPage(index - 1)}
        disabled={atStart}
        aria-label="Previous page"
      >
        <ArrowLeftIcon className="ink-cta__icon" />
        <span className="ink-pagenav__turn-label">Prev</span>
      </button>

      <span className="ink-pagenav__count tabular-nums text-rim">
        {String(index + 1).padStart(2, '0')}
        <span className="text-regolith"> / {String(BEAT_COUNT).padStart(2, '0')}</span>
      </span>

      <ol className="ink-pagenav__track">
        {titles.map((title, i) => (
          <li key={title}>
            <button
              type="button"
              className="ink-pagenav__segment"
              aria-label={title}
              aria-current={i === index ? 'page' : undefined}
              onClick={() => goToPage(i)}
            >
              <span className={i === index ? 'is-active' : ''} />
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="ink-pagenav__turn"
        onClick={() => goToPage(index + 1)}
      >
        {atEnd ? 'Cover' : 'Next'}
        {atEnd ? (
          <ArrowUpIcon className="ink-cta__icon" />
        ) : (
          <ArrowRightIcon className="ink-cta__icon" />
        )}
      </button>
    </nav>
  )
}
