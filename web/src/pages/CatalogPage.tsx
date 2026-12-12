import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATALOG, CATEGORIES, GENRES } from '../data/catalog'
import { EDITION } from '../data/edition'
import { LOCALE, t } from '../locales'
import { BookList } from '../components/BookList'
import { NavBar } from '../components/NavBar'
import { preparedCount } from '../hooks/preparedAudio'
import { useOnline, usePlayableManifest } from '../hooks/offlineBooks'

/** For searching: without case, accents or punctuation, so "bronte" and "winnie the pooh" find their books (books#75). */
const plain = (text: string) =>
  text.normalize('NFD').replace(/[\p{M}'’‘]/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const SEARCHABLE = new Map(CATALOG.map(b => [b.id, plain([
  b.title, b.author, LOCALE.genre(b.genre), ...b.tags,
  ...CATEGORIES.filter(c => b.categories?.includes(c)).map(c => t(`category.${c}`)),
].join(' '))]))

const SORTS = ['title', 'author', 'year'] as const

export function CatalogPage() {
  // Every filter is in the URL, so they survive going back from a book, can be linked, and the home button clears them
  const [params, setParams] = useSearchParams()
  const setParam = (name: string, value: string | null) => setParams(p => {
    if (value) p.set(name, value)
    else p.delete(name)
    return p
  }, { replace: true })
  // Typed in the top bar (components/CatalogSearch.tsx)
  const search = params.get('q') ?? ''
  const audioOnly = params.get('audio') === '1'
  const setAudioOnly = (on: boolean) => setParam('audio', on ? '1' : null)
  const category = CATEGORIES.find(c => c === params.get('category')) ?? null
  const genre = GENRES.find(g => g === params.get('genre')) ?? ''
  const sort = SORTS.find(s => s === params.get('sort')) ?? 'title'
  // Each category has its own topics
  const setCategory = (c: string | null) => setParams(p => {
    p.delete('topic')
    if (c) p.set('category', c)
    else p.delete('category')
    return p
  }, { replace: true })
  // Offline, only saved books can be listened to (books#24)
  const manifest = usePlayableManifest()
  const online = useOnline()
  // Books with narration can be listened to; none show as such while the manifest loads (books#19)
  const entries = useMemo(
    () => CATALOG.map(book => ({ book, narrated: Boolean(manifest && preparedCount(manifest, book.id)) })),
    [manifest],
  )

  // The most common tags of the category's books, without those on most of them ("classic") or named like a category
  const topics = useMemo(() => {
    const books = CATALOG.filter(b => !category || b.categories?.includes(category))
    const counts = new Map<string, number>()
    for (const name of books.flatMap(b => b.tags)) counts.set(name, (counts.get(name) ?? 0) + 1)
    return [...counts]
      .filter(([name, n]) => n > 1 && n <= books.length / 2 && !CATEGORIES.some(c => c === name))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([name]) => name)
  }, [category])
  const tag = topics.find(name => name === params.get('topic')) ?? ''

  const filtered = useMemo(() => {
    let books = [...entries]

    const words = plain(search).split(' ')
    books = books.filter(({ book }) => words.every(w => SEARCHABLE.get(book.id)!.includes(w)))
    if (category) books = books.filter(({ book }) => book.categories?.includes(category))
    if (genre) books = books.filter(({ book }) => book.genre === genre)
    if (tag) books = books.filter(({ book }) => book.tags.includes(tag))
    if (audioOnly) books = books.filter(e => e.narrated)

    books.sort((a, b) => {
      if (sort === 'year') return a.book.year - b.book.year
      return a.book[sort].localeCompare(b.book[sort])
    })

    return books
  }, [entries, search, category, genre, tag, audioOnly, sort])

  const filtering = Boolean(search || category || genre || tag || audioOnly)

  return (
    <div className="min-h-dvh bg-page text-text">
      <NavBar />

      <main>
      {/* For screen readers and search engines */}
      <h1 className="sr-only">{t('catalog.heading', { name: EDITION.name })}</h1>

      {/* One compact bar, so the books start near the top: on phones the categories scroll sideways; on wide
          screens everything flows together, with nothing hidden */}
      <div className="px-4 md:px-6 pt-3 pb-3 max-w-6xl mx-auto flex flex-col md:flex-row md:flex-wrap gap-2 md:gap-1.5">
        {CATEGORIES.length > 0 && (
          <div role="group" aria-label={t('catalog.categories')} className="flex md:contents gap-2 overflow-x-auto -mx-4 px-4">
            {[null, ...CATEGORIES].map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`shrink-0 min-h-10 md:min-h-8 rounded-lg border px-3 py-1 text-sm md:text-xs font-semibold transition ${
                  category === c ? 'bg-accent border-accent text-btn-text' : 'bg-surface border-border text-text hover:border-accent'
                }`}
              >
                {c ? t(`category.${c}`) : t('catalog.allCategories')}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 md:gap-1.5">
          {/* The categories cover the genres; an edition without categories has this instead */}
          {CATEGORIES.length === 0 && (
            <select
              value={genre}
              onChange={e => setParam('genre', e.target.value)}
              aria-label={t('catalog.genre')}
              className="flex-1 w-0 min-w-24 md:w-auto md:flex-none min-h-10 md:min-h-8 bg-surface border border-border rounded-lg px-2 py-1 text-text text-base md:text-xs"
            >
              <option value="">{t('catalog.allGenres')}</option>
              {GENRES.map(g => <option key={g} value={g}>{LOCALE.genre(g)}</option>)}
            </select>
          )}
          <select
            value={tag}
            onChange={e => setParam('topic', e.target.value)}
            aria-label={t('catalog.topic')}
            className="flex-1 w-0 min-w-24 md:w-auto md:flex-none min-h-10 md:min-h-8 bg-surface border border-border rounded-lg px-2 py-1 text-text text-base md:text-xs"
          >
            <option value="">{t('catalog.allTopics')}</option>
            {topics.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <select
            value={sort}
            onChange={e => setParam('sort', e.target.value === 'title' ? null : e.target.value)}
            aria-label={t('catalog.sort')}
            className="flex-1 w-0 min-w-24 md:w-auto md:flex-none min-h-10 md:min-h-8 bg-surface border border-border rounded-lg px-2 py-1 text-text text-base md:text-xs"
          >
            <option value="title">{t('catalog.byTitle')}</option>
            <option value="author">{t('catalog.byAuthor')}</option>
            <option value="year">{t('catalog.byYear')}</option>
          </select>
          <button
            onClick={() => setAudioOnly(!audioOnly)}
            aria-pressed={audioOnly}
            className={`shrink-0 rounded-lg px-3 py-1 min-h-10 md:min-h-8 text-sm md:text-xs font-semibold border transition ${
              audioOnly ? 'bg-accent border-accent text-btn-text' : 'bg-surface border-border text-text hover:border-accent'
            }`}
          >
            {t('catalog.audiobooks')}
          </button>
        </div>
      </div>

      <section className="px-4 md:px-6 pb-20 max-w-6xl mx-auto">
        <h2 className={filtering ? 'text-xs font-semibold text-text-dim mb-2' : 'sr-only'}>
          {filtering
            ? t(audioOnly && !search && !category && !genre && !tag ? 'catalog.audiobookCount' : 'catalog.resultCount', { count: filtered.length })
            : t('catalog.allBooks')}
        </h2>
        <BookList books={filtered.map(e => e.book)} />
        {filtered.length === 0 && (
          <p className="text-text-muted py-12 text-center">
            {t(audioOnly && !manifest ? 'catalog.loadingAudiobooks' : audioOnly && !online ? 'catalog.noAudiobooksOffline' : 'catalog.noMatch')}
          </p>
        )}
      </section>
      </main>

      <footer className="pt-4 pb-8 text-center">
        <a href="https://freeappstore.online" target="_blank" rel="noopener" className="inline-block py-3 text-[11px] font-medium text-text-dim hover:text-text transition-colors">
          {t('catalog.footer')}
        </a>
      </footer>
    </div>
  )
}
