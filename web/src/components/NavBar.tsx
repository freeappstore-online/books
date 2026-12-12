import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CatalogSearch } from './CatalogSearch'
import { HeartIcon } from './FavoriteButton'
import { useOnline } from '../hooks/offlineBooks'
import { t } from '../locales'

interface Props {
  /** The page's name; the reader shows its book's title here */
  title?: string
  /** Optional subtitle (e.g. author, genre) */
  subtitle?: string
  /** The reader's controls. With them the navigation is icons only, so the title and text keep their space */
  actions?: ReactNode
}

const ITEMS = [
  { to: '/favorites', label: t('nav.favorites'), icon: <HeartIcon /> },
  { to: '/recent', label: t('nav.recent'), icon: <Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></Icon> },
  { to: '/library', label: t('nav.myBooks'), icon: <Icon><path d="M5 4v16M10 4v16M14.5 4.5l5 15" /></Icon> },
  {
    to: '/settings',
    label: t('nav.settings'),
    icon: <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" /></svg>,
  },
]

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export function NavBar({ title, subtitle, actions }: Props) {
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/'
  const online = useOnline()
  const compact = Boolean(actions)

  return (
    <header className="relative border-b border-border px-4 md:px-6 py-2.5 md:py-3">
      {/* Phones: the home button and search, then the labelled navigation on a row of its own. In the reader, up to lg:
          home, title and icons, then the actions on a row of their own */}
      <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${compact ? 'lg:flex-nowrap' : ''}`}>
        {/* Only a title may shrink (it truncates): without one the home button would slide under the Offline badge */}
        <div className={`flex items-center gap-3 md:gap-5 ${compact ? 'flex-1 min-w-0' : 'shrink-0'}`}>
          {/* Always visible: the way back to the catalogue */}
          <Link
            to="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            aria-label={t('app.browseBooks')}
            title={t('app.browseBooks')}
            className={`min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg transition shrink-0 ${pathname === '/' ? 'bg-accent-soft text-accent' : 'hover:bg-surface-hover'}`}
          >
            <Icon><path d="M4 11 12 4l8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" /></Icon>
          </Link>
          {/* The navigation marks the current page; only a book's title needs showing */}
          {title && !compact && <h1 className="sr-only">{title}</h1>}
          {title && compact && (
            <div className="min-w-0">
              <h1 className="text-sm md:text-base font-medium truncate">{title}</h1>
              {subtitle && <div className="text-xs text-text-dim truncate">{subtitle}</div>}
            </div>
          )}
        </div>

        {!compact && <CatalogSearch />}

        {!online && (
          <span className="shrink-0 px-2 py-1 rounded-full text-[11px] font-semibold bg-warning/15 text-warning" title={t('nav.offlineHint')}>
            {t('nav.offline')}
          </span>
        )}

        <nav
          aria-label={t('nav.main')}
          className={compact ? 'flex shrink-0' : 'w-full md:w-auto md:ml-auto grid grid-cols-[repeat(auto-fit,minmax(4.25rem,1fr))] md:flex gap-1'}
        >
          {/* In the reader a heart marks the book, so a second one leading to Favorites would be mistaken for it */}
          {ITEMS.filter(({ to }) => !compact || to !== '/favorites').map(({ to, label, icon }) => {
            const current = pathname === to
            return (
              <Link
                key={to}
                to={to}
                aria-current={current ? 'page' : undefined}
                aria-label={compact ? label : undefined}
                title={compact ? label : undefined}
                className={`items-center justify-center rounded-lg font-semibold transition ${
                  current ? 'bg-accent-soft text-accent' : 'text-text hover:bg-surface-hover'
                } ${compact
                  // Phones: the title needs the room, and the home button leads back to the whole navigation
                  ? `min-h-10 min-w-10 ${to === '/recent' ? 'hidden sm:flex' : 'flex'}`
                  : 'flex flex-col md:flex-row gap-0.5 md:gap-2 min-h-12 md:min-h-10 px-1 md:px-3 text-xs md:text-sm whitespace-nowrap'}`}
              >
                {icon}
                {!compact && label}
              </Link>
            )
          })}
        </nav>

        {/* Actions: own row below lg */}
        {actions && (
          <div className="w-full lg:w-auto flex flex-wrap items-center justify-end gap-2 md:gap-3 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  )
}
