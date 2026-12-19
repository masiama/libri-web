# Changelog

All notable changes to this project are listed here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project uses [Semantic Versioning](https://semver.org/).

## [2.1.0] - 2026-12-19

Collections. Needs libri-api v2.2.0.

### Added

- Collections: group your books into named collections, nested as deep as you like (for example NL › Left Bookcase › 3rd shelf). A book can be in many collections.
- My library has two tabs, My books and Collections. The Collections tab shows a box per top-level collection with cover previews.
- A collection page with a breadcrumb, sub-collection chips, sort, a pager and a switch to include or leave out books from the collections inside.
- Create, rename, move and delete a collection. Delete says which collections go and that your books stay.
- A book's page lists every collection it is in as a chain of links, and has an "Add to collection" button with a picker (tree, search, "New collection"). Ticks apply when you press Save.
- "Not in any collection" filter on My books.
- Select mode on My books and on collection pages: tap covers or Shift-click for a range, then use the round button for the list of picked books. Add them to a collection in one go (a dash in the picker means some of them are already in), or remove them from the collection and undo it.

### Changed

- The home page is the My books tab. Collections are at `/collections`.
- Uses the collection endpoints of libri-api v2.2.0.

## [2.0.0] - 2026-12-10

Your own library. Needs libri-api v2.0.0.

### Added

- Personal library: the home page is now "My library", with sort (newest, oldest, title, author), a pager and an empty state that leads to Scan.
- Add or remove a book from its detail page. Owned books show a green check on the cover and an "In your library" bar.
- Scan has Check and Add modes. Check tells you if a book is yours; Add puts every scanned book in your library. Scan cards and the session list show ownership and offer Add.
- Scan suggests a fixed code with a "Use this" button when a typed code has a typo.
- The scan session is kept when you open a book and come back.
- Header search over the whole catalogue: a dropdown on iPad and desktop, a full-screen search on phones. Results show an owned check, and adding or removing a book updates them.
- Install the app on a phone: a web app manifest, icons, iOS launch images and a splash screen while the app loads.
- `pnpm check` runs the build, lint, format, unused-code check and tests.

### Changed

- **Breaking:** uses the new book endpoints of libri-api v2.0.0 (`/books` returns ownership).
- The library page no longer searches; use the header search.
- Restyled the scan page: header, failure, not-in-catalogue and looking-up cards, session list, field, camera picker and hints.
- `/api` is proxied to `VITE_API_BASE` on Vercel.
- Regenerated the API client and updated dependencies.

### Fixed

- Scan respects reduced motion.
- Balanced spacing in the scan page header.

## [1.0.0] - 2026-11-02

The new design.

### Added

- New look: design tokens, fonts, restyled buttons and a sticky app header with the logo and a scan button.
- Library as a grid of book covers, with loading placeholders, a compact pager (the page is kept in the URL) and a retry screen when the library fails to load.
- Search the library by title or author.
- Book detail page, behind a signed-in layout:
  - ISBN card with a copy button.
  - Scannable barcode card with Reading Rex.
  - Share button.
  - "Buy on {store}" link.
  - A 3D book you can drag to turn and tap to open. It is sized from its images and colors its spine and back from the front cover.
  - Loading, not-found and failed-to-load states.
- Scan page, replacing the scanner popup:
  - Dark screen with a reticle and laser.
  - Type an ISBN by hand.
  - "Looking up" and "Found" cards.
  - Not-in-catalogue and unreadable-code messages.
  - "This session" list and a count of scanned books.
  - Camera permission messages and a camera picker.
- Account menu (bottom sheet on phones, dropdown on larger screens) with a dark theme switch.
- Sign-in and sign-up pages with an email code step.
- Password strength meter on sign-up, with a peeking dino that reacts to focus, errors and success.
- Password reset by email code.
- Links out of sign-in and sign-up errors.
- Messages when copying the ISBN or share link fails.
- A 404 page.
- Tests for the theme, back and sign-in hooks, and the ISBN fix.

### Changed

- The barcode scanner moved from a popup on the book list to its own page.
- Regenerated the API client from the updated OpenAPI schema.
- Updated dependencies.

### Fixed

- Book titles now carry their language, and password strength is announced to screen readers.
- Even cover corners and a clear button in the search field.
- Matching sizes on book pages, and long titles now wrap.
- Header size and transparency, account menu icon, label and shadow, and the toast icon.

## [0.1.0] - 2026-09-27

First working version (MVP): API connection and barcode scanning.

### Added

- App set up with TanStack Router, with the oxc linter and formatter.
- Sign-in with Clerk.
- API client generated by Orval, with a paginated book list.
- Barcode scanner popup on the book list.

### Fixed

- Response bodies are read according to their content type instead of being assumed.
