import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { t } from '../locales'

/** The top bar's search (books#71): filters the catalogue as you type; from other pages, Enter opens it with the results. */
export function CatalogSearch() {
  const isCatalog = useLocation().pathname === '/'
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [text, setText] = useState(q)
  const inputRef = useRef<HTMLInputElement>(null)

  // Changed from outside, e.g. cleared by the home button. While typing, the URL lags behind the field.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setText(q)
  }, [q])

  const change = (value: string) => {
    setText(value)
    if (isCatalog) setParams(p => {
      if (value) p.set('q', value)
      else p.delete('q')
      return p
    }, { replace: true })
  }

  return (
    <form
      role="search"
      onSubmit={e => {
        e.preventDefault()
        if (!isCatalog) navigate(`/?q=${encodeURIComponent(text)}`)
        // Closes the phone's keyboard, so the results show
        else inputRef.current?.blur()
      }}
      className="flex-1 min-w-32 max-w-xl"
    >
      <input
        ref={inputRef}
        type="search"
        value={text}
        onChange={e => change(e.target.value)}
        placeholder={t('catalog.searchLabel')}
        aria-label={t('catalog.searchLabel')}
        aria-keyshortcuts="/"
        data-shortcut="search"
        className="w-full min-h-10 bg-surface border border-border rounded-lg px-3 py-2 text-base md:text-sm text-text placeholder-text-dim focus:border-accent transition"
      />
    </form>
  )
}
