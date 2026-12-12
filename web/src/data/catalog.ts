// The books are described in edition/books/<slug>.toml; edition/books.json is generated from those
// files and the built texts by scripts/catalog/books.py (fetch.py runs it after a build). Don't edit it by hand.
import BOOKS from '@edition/books.json'
import type { CatalogBook } from './book'

export const CATALOG: CatalogBook[] = BOOKS

export const GENRES = [...new Set(CATALOG.map(b => b.genre))].sort()

/** The category buttons, in the order shown: fixed keys (scripts/catalog/books.py) that have books here (books#69) */
export const CATEGORIES = ([
  'children', 'adventure', 'mystery', 'fantasy', 'horror', 'romance', 'humor', 'history', 'society',
  'philosophy', 'true-stories', 'short-stories', 'plays-poetry',
] as const).filter(c => CATALOG.some(b => b.categories?.includes(c)))
