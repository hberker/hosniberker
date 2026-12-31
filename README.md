# hosniberker: personal portfolio

Portfolio site for **Hosni Berker**, built with [Astro](https://astro.build) and
deployed to GitHub Pages. Static HTML and two typefaces. The figures are canvas,
WebGL and Web Audio in plain TypeScript, with no client-side framework.

**Live URL:** `https://hberker.github.io/hosniberker/`
(or `https://hberker.github.io/` if the repo is renamed, see
[Hosting modes](#hosting-modes)).

## Structure

| Page      | Route          | Source |
| --------- | -------------- | ------ |
| Home      | `/`            | `src/pages/index.astro`: the hero, six projects that each run a live figure on a colour of their own, older work, experience and film |
| Film      | `/film/`       | `src/pages/film.astro`: a pile of prints to click through, the negatives on a light table with a loupe, then all the prints, built from the rolls in `src/photos/` |
| Write-ups | `/projects/…/` | `src/pages/projects/*.astro`: one page per project, in the `src/layouts/Writeup.astro` layout |
| Not found | `/404.html`    | `src/pages/404.astro`: the light table again, with a strip of blank film |

- `src/components/Scene.astro`: a project on its own ink. The home page shows six of them,
  and four are also the top of that project's page.
- `src/components/figures/`: the figure in each scene, paired with a file in `src/scripts/`.
  The markup says the same thing without the script.
- `src/components/writeup/`: the parts of a write-up.
  [`design/DESIGN.md`](design/DESIGN.md) lists what each figure shows.
- `src/lib/`: photos, notes and pitch detection, build stamp, URLs.
- `src/styles/global.css`: the inks and the other tokens, and the few classes that every page
  shares.

## Updating content

- **Intro and contact**: `src/data/site.ts`. The sentence in the hero is in
  `src/components/Hero.astro`.
- **Projects**: `src/data/projects.ts`. Each entry takes `slug`, `name`, `ink`, `summary`
  and `links` (`Code`, `Try it`, `Video`, `Product site`, `Report (PDF)` or
  `Poster (PDF)`). The most intriguing one comes first. `cards` are the ones without a page of
  their own. The home page lays them out in `src/pages/index.astro`.
- **Write-ups**: the words are in `src/pages/projects/<slug>.astro`, as parts with a title each.
  The numbers of Attention-Gated Steering are in `src/data/methods.ts` and `results.ts`, and
  its quoted replies in `steering.ts` and `cases.ts`.
- **A new project**: add it to `projects.ts`. Give it an ink in `src/styles/global.css`
  (`data-ink`, and `data-lit` for its accent on the dark ground), a figure in
  `src/components/figures/` that `Scene.astro` knows about, and a page in
  `src/pages/projects/<slug>.astro` that uses the `Writeup` layout. Then put a
  `<Scene slug="…">` on the home page and a line in `scripts/generate-cards.mjs`.
- **Stanford courses**: `src/data/courses.ts`. Each entry takes `code`, `name`, `url`, `when`,
  a sentence on the assignments and the `slug` of the project made for it.
- **Older projects**: a few sentences in `src/components/MoreWork.astro`.
- **Reports and other PDFs**: put them in `public/reports/` and link them with
  `withBase('/reports/<file>.pdf')` from `src/lib/url.ts`.
- **Experience and education**: `src/data/experience.ts` (`when`, `org`, `mark`, `url`, `role`,
  `paragraphs`). A mark is a drawing in `src/marks/`.
  See [`src/marks/README.md`](src/marks/README.md).
- **Photos**: make a folder for the roll in `src/photos/` and put the scans in it.
  See [`src/photos/README.md`](src/photos/README.md).
- **Build stamp**: automatic. `src/lib/build.ts` puts the date and the commit in the
  footer.
- **Share cards and icons**: `npm run build && npm run cards` photographs the built
  site into `public/cards/`, and redraws `public/favicon.ico` and
  `public/apple-touch-icon.png` from `public/favicon.svg`. Run it after a change to
  the hero or to the top of a project's page. It uses the system's Chrome, or
  `CHROMIUM_PATH` if that is set.

- **Stills**: `npm run build && npm run stills` takes the pictures of the ray tracer and the
  pasta shredder that browsers without WebGL get, `src/images/tracer.webp` and `shredder.webp`.
  Run it after a change to either figure, then build again.

## Development

```sh
npm install
npm run dev       # local dev server
npm run build     # production build into dist/
npm run preview   # serve the production build
```

The first build encodes every photograph as AVIF and takes about a minute. After
that they come from Astro's cache.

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

[`design/DESIGN.md`](design/DESIGN.md) describes the system under v6, and how the photograph
in the hero was cut into layers under v5. The earlier versions stay there as
history, with their mockups in `design/explorations/` (open them in a browser after
`npm install`: they load fonts from `node_modules`).

Checked before shipping: axe-core finds nothing on any page, Lighthouse gives 99 to 100
in every category on phone and desktop, and the layout holds from 320 to 2560 pixels
wide. Every figure works by keyboard and by touch, stays still under
`prefers-reduced-motion`, and leaves its words on the page without JavaScript. The pages
also print, and keep their figures in high contrast mode.
