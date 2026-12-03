# hberker.github.io: personal portfolio

Portfolio site for **Hosni Berker**, built with [Astro](https://astro.build),
deployed to GitHub Pages. Dark, fast, no client-side framework: the only
inline JavaScript shipped runs the `/film/` light table and the Fretboard
Trainer pluck demo.

**Live URL:** `https://hberker.github.io/hosniberker/`
(or `https://hberker.github.io/` if the repo is renamed, see
[Hosting modes](#hosting-modes)).

## Structure

| Page      | Route          | Source |
| --------- | -------------- | ------ |
| Home      | `/`            | `src/pages/index.astro`: single-column page: hero, Work, Experience and Film |
| Film      | `/film/`       | `src/pages/film.astro`: auto-built from images in `src/photos/`, presented as negatives on a light table |
| Write-ups | `/projects/…/` | `src/pages/projects/*.astro`: long-form project pages (shared shell: `src/layouts/Writeup.astro`) |
| Not found | `/404.html`    | `src/pages/404.astro`: 404 page with a blank film frame |

## Updating content

- **Intro / contact**: `src/data/site.ts` (`name`, `role`, `location`,
  `email`, `github`, `linkedin`, `description`).
- **Projects & coursework**: `src/data/projects.ts`. Each `Project` entry
  takes `slug`, `name`, `year` (`''` when unknown), `kind`, optional
  `status`, `summary`, `stack`, `links` (`Code`, `Try it`, `Video`,
  `Product site`, or `Report (PDF)`), `group` (`'project'` or
  `'coursework'`), `school` (coursework only; the home page groups
  coursework under "Coursework, <school>", in the order the schools first
  appear), and optional `writeup`. Entries with `writeup: true` link to
  `/projects/<slug>/` (add a page under `src/pages/projects/` using the
  `Writeup` layout). Reports and other PDFs go in `public/reports/` and are
  linked with `withBase('/reports/<file>.pdf')` from `src/lib/url.ts`.
- **Older projects**: `src/data/archive.ts` (`year`, `name`, `href`,
  `summary`), rendered inside the collapsible archive on the home page.
- **Experience & education**: `src/data/experience.ts` (`when`, `org`,
  `url`, `role`, `paragraphs`, optional `stack`).
- **Photos**: drop image files into `src/photos/` (see
  [`src/photos/README.md`](src/photos/README.md)). `src/lib/photos.ts`
  loads and sorts them and generates the `[280, 420, 560]` WebP thumbnails
  and `1600`px WebP full images shared by the home contact sheet and `/film/`.
- **Build stamp**: automatic via `src/lib/build.ts`, which resolves the
  UTC build date (`YYYY-MM-DD`) and 7-character git SHA (falling back to
  `GITHUB_SHA`) for `Footer.astro`.
- **Social-share image**: run `npm run og` after changing `name`, `role`,
  or `location` in `src/data/site.ts` to regenerate `public/og.png` (uses
  system Chrome, or `CHROMIUM_PATH` if set).

## Development

```sh
npm install
npm run dev       # local dev server
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the
site with [withastro/action](https://github.com/withastro/action) and
publishes it with `actions/deploy-pages`.

**One-time setup:** in the repo settings → *Pages*, set **Source** to
**GitHub Actions** (first workflow run may prompt this automatically).

### Analytics

Every page loads [GoatCounter](https://www.goatcounter.com/) (free,
no-cookie page analytics). Pageviews start recording once the `hberker`
site code is claimed: sign up at goatcounter.com with code **hberker**
(matching the `data-goatcounter` URL in `src/layouts/Base.astro`). Until
then the script is a silent no-op for visitors.

### Hosting modes

`astro.config.mjs` derives the site URL and base path from
`GITHUB_REPOSITORY`, so both GitHub Pages modes work with **zero code
changes**:

| Repo name           | Published at                            |
| ------------------- | --------------------------------------- |
| `hosniberker`       | `https://hberker.github.io/hosniberker/` |
| `hberker.github.io` | `https://hberker.github.io/`             |

To claim the clean root domain later, rename the repository to
`hberker.github.io` and re-run the deploy workflow. **Note:** a repo named
`hberker.github.io` already exists on this account (an older personal
site). It must be renamed or deleted first.

## Design

The design brief, the explored-and-rejected directions, and the rationale
for the final one live in [`design/DESIGN.md`](design/DESIGN.md), with
self-contained HTML mockups in `design/explorations/` (open them in a
browser after `npm install`: they reference fonts from `node_modules`).

Quality floor verified before shipping: Lighthouse 100/100/100/100
(performance / accessibility / best practices / SEO) on home and film
pages, zero axe-core violations on every page, responsive to 390px,
keyboard-operable lightbox, metric-adjusted font fallbacks (CLS = 0).
