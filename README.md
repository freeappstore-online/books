# Books

Read classic books free, online or offline, with audio narration for selected titles. Your progress saves automatically.

**Category:** Learning  
**Live:** [books.freeappstore.online](https://books.freeappstore.online)

## Development

```bash
pnpm install
pnpm dev
```

## Finding books

The catalogue's category buttons (Kids, Adventure, Mystery & crime…) come from each book's `categories`
([adding books](docs/adding-books.md)); the smaller topics below them are the most common tags in the
chosen category. **Favorites** holds the books marked with the heart, **Recent** every book opened or
played, latest first. Both are kept on the device.

## Playback settings

**Settings → Listening → Speed** has a slider from 0.5× to 3× in 0.05× steps, with the current speed shown above it. Tap the speed
button in the player to choose directly, or use `[` and `]` to adjust one step.
The speed is remembered on the device.

**Skip preface** is off by default. Turn it on to open or start a book at its first
chapter after introductory sections; progress in later chapters is preserved.
It uses section titles (including prefaces, introductions and dedications), and
also supports books organized into staves, acts, or unnumbered stories and poems.
The chapter list and bookmark links still let you choose the preface explicitly.
The preference is saved on the device and is also available in the player's Listening panel.

In **Settings → Listening**, **Continue to the next chapter** is on by default:
playback continues through the book's narrated chapters. Turn it off to stop after
each chapter. A sleep timer can stop playback earlier: choose a preset, 1–1,440
custom minutes, or the end of the current chapter. The timer counts down while
playing, pauses with playback, and can be extended or cancelled. It clears on
reload; the last duration is remembered for next time. The player bar's moon
button provides quick timer choices, and its Listening panel has the full controls.

**Scroll with audio** keeps the highlighted words visible by default. Scrolling
the reading page manually suspends following until **Follow audio** is pressed.
The preference is saved on the device. Read-along requires published timing data.
Word timestamps, when published, drive highlighting and tap-to-seek directly;
sentence-only recordings estimate word positions. See [the timing format](docs/read-along-timings.md).

## Tests

In `web/` (CI runs all of them on every push and pull request: `.github/workflows/test.yml`):

```bash
pnpm exec tsc -b          # typecheck, app and tests
pnpm test                 # Vitest (unit; also run by the deploy before it builds): read-along, narration manifest, positions, text sizes, offline helpers
pnpm exec playwright install chromium firefox webkit   # once
pnpm test:e2e             # Playwright: builds, serves the build, runs every project
pnpm test:e2e --project=chromium   # one project: chromium, firefox, webkit (iPhone 13), edge or es
```

The e2e tests stub Hugging Face with silent WAVs and generated timings (`web/e2e/fixtures.ts`), so
they need no network. The `edge` project covers offline and app-update edge cases in Chromium with
the real service worker, against `web/e2e/edge/server.ts`, which can stall a stream and serve a second
build of the app. The `es` project builds the Spanish test edition (`web/test/edition-es/`) and checks
that no English is left in the interface (books#54).

Before closing a playback issue, also check on real devices, which headless browsers can't stand in for:

- **iPhone, Safari** (and added to the Home Screen): Play starts on the first tap; audio carries on
  with the screen locked; lock-screen play/pause, ±seek and previous/next chapter work; the next
  chapter starts by itself with the screen locked; a call or unplugged headphones pause it and the
  app shows Paused.
- **Android, Chrome**: the same, from the notification controls.

## Adding books

See [docs/adding-books.md](docs/adding-books.md): text from Project Gutenberg, then pre-generated narration.

## Deploy

Push to main — auto-deploys to R2 via GitHub Actions.

## Marketing catalogue

The website at [books.freewebstore.online](https://books.freewebstore.online/) uses the same catalogue as the reader. After changing the catalogue, generate its crawlable HTML, filter script and metadata:

```bash
node scripts/marketing/generate.mjs /tmp/books-marketing
```

Through the FreeWebStore MCP session for Books, read the current `catalog` section and patch its `#bookGrid` contents, filters, count and JSON-LD with the fragments in `catalog.json`. Upload `books.js` with `set_site_script`, and apply `meta.json` with `set_meta`. Update the hero's book count too. Keep website styling, wrapper classes and help content in FreeWebStore. Review desktop, mobile and JavaScript-disabled previews, dry-run `push_update`, then publish. The catalogue must contain its reader links in the HTML before JavaScript runs; the script enhances the cards and adds filtering.

## License

MIT
