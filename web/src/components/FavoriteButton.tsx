import type { CatalogBook } from '../data/book'
import { setFavorite, useFavorites } from '../hooks/useReadingProgress'
import { t } from '../locales'

/** The heart that keeps a book under Favorites (books#70). */
export function FavoriteButton({ book, className }: { book: CatalogBook; className: string }) {
  const on = book.id in useFavorites()
  const label = t('favorites.toggle', { title: book.title })
  return (
    <button
      onClick={() => setFavorite(book.id, !on)}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`flex items-center justify-center transition ${on ? 'text-accent' : 'text-text-muted hover:text-accent'} ${className}`}
    >
      <HeartIcon filled={on} />
    </button>
  )
}

export function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z" />
    </svg>
  )
}
