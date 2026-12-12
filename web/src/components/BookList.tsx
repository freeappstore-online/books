import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { readPath, type CatalogBook } from '../data/book'
import { LOCALE, t } from '../locales'
import { BookCover } from './BookCover'
import { FavoriteButton } from './FavoriteButton'
import { booksInProgress, progressPercent, useFinished, type BookProgress } from '../hooks/useReadingProgress'
import { useAudioPlayer } from '../hooks/useAudioPlayer'
import { preparedCount, usePreparedManifest } from '../hooks/preparedAudio'
import { useOfflineBooks, useOnline, usePlayableManifest } from '../hooks/offlineBooks'

/** Books one per row, with their progress: the catalogue, Favorites and Recent. */
export function BookList({ books }: { books: CatalogBook[] }) {
  const { history } = useAudioPlayer()
  const finished = useFinished()
  const { saved } = useOfflineBooks()
  const online = useOnline()
  // Offline, only saved books can be listened to (books#24)
  const playable = usePlayableManifest()
  // Listened shares need every narrated book's lengths, playable now or not
  const manifest = usePreparedManifest()
  const progress = useMemo(
    () => new Map(booksInProgress(history, manifest, finished).map(p => [p.slug, p])),
    [history, manifest, finished],
  )

  return (
    <div className="grid gap-3 md:gap-4">
      {books.map(book => (
        <BookListItem
          key={book.id} book={book} narrated={playable ? preparedCount(playable, book.id) : 0}
          saved={Boolean(saved[book.id])} online={online}
          progress={progress.get(book.id)} finished={Boolean(finished[book.id])}
        />
      ))}
    </div>
  )
}

function BookListItem({ book, narrated, saved, online, progress, finished }: {
  book: CatalogBook; narrated: number; saved: boolean; online: boolean; progress?: BookProgress; finished: boolean
}) {
  const pct = progress ? progressPercent(progress) : 0

  return (
    <div className="relative">
      <Link
        to={readPath(book.id)}
        className={`group flex gap-3 md:gap-5 bg-surface border border-border rounded-lg p-3 md:p-4 hover:border-accent transition ${!online && !saved ? 'opacity-40' : ''}`}
      >
        <BookCover book={book} size="sm" />
        <div className="flex-1 min-w-0">
          {/* Wraps (and long words break) when the interface text is large on a phone */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <div className="min-w-0">
              <h3 className="font-display text-base md:text-lg [overflow-wrap:anywhere] group-hover:text-accent transition">{book.title}</h3>
              <p className="text-xs md:text-sm text-text-muted mt-0.5">{book.author} &middot; {LOCALE.year(book.year)} &middot; {LOCALE.genre(book.genre)}</p>
            </div>
            {narrated > 0 && <AudiobookPill narrated={narrated} chapters={book.chapters} />}
          </div>

          <p className="text-xs md:text-sm text-text-dim mt-1.5 md:mt-2 line-clamp-2 hidden sm:block">{book.description}</p>

          <div className="flex gap-1.5 md:gap-2 mt-2 md:mt-3 flex-wrap items-center">
            {book.tags.slice(0, 3).map(t => (
              <span key={t} className="text-[11px] md:text-xs px-1.5 md:px-2 py-0.5 rounded-full border border-border text-text-dim">{t}</span>
            ))}
            <span className="text-[11px] md:text-xs text-text-dim ml-auto flex flex-wrap justify-end items-center gap-x-2">
              {saved && <span className="text-success">{t('offline.saved')}</span>}
              {!saved && !online && <span>{t('catalog.notSaved')}</span>}
              {!finished && pct > 0 && (
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-12 h-1 bg-surface-hover rounded-full overflow-hidden">
                    <span className="block h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="text-accent">{t('progress.percent', { pct })}</span>
                </span>
              )}
              {finished && <span className="text-success">{t('progress.finished')}</span>}
              {LOCALE.readTime(book.readMinutes)}
            </span>
          </div>
        </div>
      </Link>
      {/* Beside the link, not in it: over the cover's corner */}
      <FavoriteButton book={book} className="absolute z-20 left-3 top-3 md:left-4 md:top-4 h-10 w-10 rounded-lg bg-surface/90" />
    </div>
  )
}

/** Partly narrated books say how many chapters can be listened to (books#31). */
export function AudiobookPill({ narrated, chapters }: { narrated: number; chapters: number }) {
  return (
    <span className="shrink-0 rounded-full bg-success-soft px-2 py-1 text-[11px] font-semibold text-success">
      {narrated < chapters ? t('catalog.audiobookPartial', { narrated, chapters }) : t('catalog.audiobook')}
    </span>
  )
}
