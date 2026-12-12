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

/** Books as compact rows (two columns on wide screens), with their progress: the catalogue, Favorites and Recent. */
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
    <div className="grid gap-2 md:grid-cols-2">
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
        className={`group h-full flex gap-3 bg-surface border border-border rounded-lg p-2 hover:border-accent transition ${!online && !saved ? 'opacity-40' : ''}`}
      >
        <BookCover book={book} size="xs" />
        <div className="flex-1 min-w-0">
          <div className="pr-10">
            {/* Wraps (and long words break) when the interface text is large on a phone */}
            <h3 className="font-display text-base leading-tight [overflow-wrap:anywhere] group-hover:text-accent transition">{book.title}</h3>
            <p className="text-xs text-text-muted mt-0.5">{book.author} &middot; {LOCALE.year(book.year)}</p>
          </div>
          <p className="text-xs text-text-dim mt-1 truncate hidden sm:block">{book.description}</p>
          <div className="mt-1 text-[11px] text-text-dim flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{LOCALE.readTime(book.readMinutes)}</span>
            {narrated > 0 && <AudiobookPill narrated={narrated} chapters={book.chapters} />}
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
          </div>
        </div>
      </Link>
      {/* Beside the link, not in it */}
      <FavoriteButton book={book} className="absolute right-1 top-1 h-10 w-10 rounded-lg" />
    </div>
  )
}

/** Partly narrated books say how many chapters can be listened to (books#31). */
function AudiobookPill({ narrated, chapters }: { narrated: number; chapters: number }) {
  return (
    <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
      {narrated < chapters ? t('catalog.audiobookPartial', { narrated, chapters }) : t('catalog.audiobook')}
    </span>
  )
}
