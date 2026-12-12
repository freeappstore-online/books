import { Link } from 'react-router-dom'
import { BookList } from '../components/BookList'
import { NavBar } from '../components/NavBar'
import { CATALOG } from '../data/catalog'
import { useAudioPlayer } from '../hooks/useAudioPlayer'
import { recentBooks, useFavorites } from '../hooks/useReadingProgress'
import { t } from '../locales'

/** Books marked with the heart, latest first (books#70). */
export function FavoritesPage() {
  const slugs = Object.entries(useFavorites()).sort((a, b) => b[1] - a[1]).map(([slug]) => slug)
  return <ShelfPage title={t('nav.favorites')} empty={t('favorites.empty')} slugs={slugs} />
}

/** Every book opened or played, latest first (books#70). */
export function RecentPage() {
  return <ShelfPage title={t('nav.recent')} empty={t('recent.empty')} slugs={recentBooks(useAudioPlayer().history)} />
}

function ShelfPage({ title, empty, slugs }: { title: string; empty: string; slugs: string[] }) {
  const books = slugs.flatMap(slug => CATALOG.filter(b => b.id === slug))
  return (
    <div className="min-h-dvh bg-page text-text">
      <NavBar title={title} />
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <h2 className="text-2xl font-display mb-4">{title}</h2>
        {books.length > 0 ? <BookList books={books} /> : (
          <p className="text-text-muted">
            {empty} <Link to="/" className="text-accent underline">{t('app.browseBooks')}</Link>
          </p>
        )}
      </main>
    </div>
  )
}
