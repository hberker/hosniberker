# Design notes

[v6](#v6-the-posters-december-2026), at the end, is what the site is now, together with the
parts of [v5](#v5-the-photograph-december-2026) that its note names. Everything else is kept
as history.

## Brief

> *Historical note: kept for context; the two-column sidebar layout and light leerob palette below were superseded by v2–v4.*

Blend two references without cloning either:

- **Layout** from [brittanychiang.com](https://brittanychiang.com) — a fixed
  sidebar (name, role, scroll-aware section nav, socials) beside a single
  scrolling column of About → Experience → Projects; entries as structured,
  scannable cards with mono metadata and tech tags.
- **Style** from [leerob.com](https://leerob.com) — light, low-color,
  typographically restrained; the opposite of Chiang's dark navy/teal.

Hybrid navigation: Home holds the three sections as anchors; **Film** is a
real route with its own nav link. (An earlier Writing route was removed —
no blog planned.)

Explicitly avoided (the "generic AI portfolio" defaults): warm cream +
high-contrast serif + terracotta accent; near-black + single neon accent;
broadsheet hairline columns.

## Explorations

Four self-contained mockups live in `explorations/` — open them in a browser
after `npm install` (they load fonts from `node_modules`):

| File | Direction | Verdict |
| --- | --- | --- |
| `a-ledger.html` | Pure monochrome ink on white, Geist + Geist Mono, inversion hovers | Crispest type of the three, but fully colorless — active nav, links, and route affordances lose hierarchy; reads sterile for a recruiter-facing page. |
| `b-steel.html` | Zinc neutrals (`#fafafa` ground, white cards) + one desaturated steel-blue accent, Inter + JetBrains Mono, group-dimming hover | Strongest system: the accent does quiet, meaningful work and the dimming is a genuine light-mode translation of Chiang's spotlight. Weakness: Inter is anonymous. |
| `c-fern.html` | Warm paper + moss green, Instrument Sans + IBM Plex Mono | Pleasant and personal, but drifts toward the banned warm-cream default, and Instrument Sans is less crisp at small sizes. |
| `d-steel-geist-CHOSEN.html` | **B's palette + signature with A's typography** | The shipped direction. |

## The shipped system

> *Historical note: describes the initial v1 light-mode system, superseded by v2–v4.*

- **Palette** — pure white ground with a Tailwind-gray text scale
  (`#111827` ink, `#6b7280` faint) and a single blue accent (`#2563eb`),
  used only where it carries meaning: links, active nav indicator, focus
  rings, hover states. Cards are bordered boxes (1px `#e5e7eb`) on white.
  No gradients, no shadows beyond a subtle lift on hover. These values
  were verified against leerob.com's implementation after the initial
  zinc/steel-blue version shipped.
- **Type** — Inter (sans) + Geist Mono, self-hosted via Fontsource.
  Display weight 640 with tight tracking for the name; mono smallcaps for
  all metadata (dates, section overlines, nav, tags). Inter was chosen
  after verifying leerob.com's actual implementation — his `layout.tsx`
  imports Inter from `next/font/google` over `bg-white text-gray-900`
  with a blue interaction accent, so the shipped tokens mirror that
  (white ground, Tailwind-gray scale, blue-600 accent) rather than the
  earlier zinc/steel-blue approximation.
- **Signature interaction** (one, executed well): hovering an
  Experience/Projects list gently dims sibling cards while the hovered card
  gains the accent border and an ↗ nudge — Chiang's spotlight, translated to
  a light theme. Gated behind `hover: hover` and
  `prefers-reduced-motion: no-preference`.
- **Floor** — semantic landmarks and heading order, skip link, visible
  focus rings, keyboard-operable `<dialog>` lightbox with focus return,
  metric-adjusted font fallbacks (CLS = 0), lazy images with explicit
  dimensions, `prefers-reduced-motion` respected globally.

Verified: Lighthouse 100/100/100/100 (home and film), axe-core clean on all
four pages, responsive from 390px up.

## v2 — dark, borderless (July 2026)

> *Historical note: superseded by v4 on accent colour (`#cf9254` replaces `#60a5fa`), body tracking, and entry hover washes/stretched links.*

After living with the shipped light version, the direction changed on
explicit feedback: the bordered white cards read as "clunky boxes," and a
dark ground was what was wanted all along — specifically leerob.com's dark
mode, with brittanychiang.com's invisible-card interaction. v2 keeps the
structure and content order untouched and changes two things:

- **Theme** — leerob.com's dark mode, verified against his `layout.tsx`
  (`Inter` from `next/font/google`, `dark:bg-zinc-950`,
  `dark:text-zinc-200`, body `tracking-tight`): near-black zinc ground
  (`#09090b`) with a zinc text scale (`#e4e4e7` ink, `#a1a1aa` body,
  `#82828c` meta — a tone between zinc-400/500 so small mono text keeps
  AA) and one blue accent (`#60a5fa`), kept scarce leerob-style: hover
  titles, inline-link hovers, focus rings. Tags are neutral zinc chips.
  Body tracking tightened to `-0.025em` to match his texture.
  `color-scheme: dark` so UA chrome (scrollbars, form controls) follows.
- **Entries instead of cards** — the border/background/padding box is
  gone; entries are plain text in the page flow (date column + content).
  On hover, a linked entry reveals a translucent zinc wash that bleeds
  ~1rem past the text edges (Chiang's negative-inset treatment — the page
  highlights, not a box), the title tints to the accent, the ↗ nudges, and
  siblings dim. The whole entry is one click target to the external site,
  via a stretched pseudo-element sized to match the wash exactly. Entries
  without a URL get no wash and no pointer. Gated behind `hover: hover`;
  `:focus-within` shows the wash for keyboard users unconditionally.

Everything else — fonts, metric-adjusted fallbacks, layout grid,
scroll-spy, lightbox — carries over unchanged.

## v3 — write-ups, the light table, and a footer (July 2026)

> *Historical note: tag chips, the old colophon footer, and auto-playing the light table on open were replaced in v4.*

Three additions, no theme changes:

- **Project write-ups** — projects with real source material (C-Note,
  WisprFree, Guitar Trainer) gained long-form pages under `/projects/…`,
  rendered through a shared `Writeup` layout (breadcrumb, mono meta line,
  tag chips, external-link row, measure-limited prose). On the home list an
  entry with a write-up links internally and its indicator is a `→` that
  nudges sideways, while external-only entries keep the `↗`. The C-Note
  page adapts (with credit and a link) teammate Zach Behrman's write-up and
  photos.
- **Film as a light table** — the masonry grid became cut strips of
  negatives: film-base panels with punched sprocket rows, amber edge
  markings (`HB 135 · ROLL 01`, frame numbers), and thumbnails shown
  inverted with the orange mask of colour negative stock. Hovering a frame
  "develops" it to a positive; clicking puts it on the light table — a
  full-screen tape of frames that slides horizontally across a glowing
  panel, Lightroom-filmstrip style. The viewer auto-advances every 5s with
  a visible pause control (WCAG 2.2.2), skips auto-play entirely under
  `prefers-reduced-motion`, lazy-loads only the current frame ± 1, and
  keeps the keyboard/focus behaviour of the old lightbox.
- **Colophon + analytics** — a shared footer (built-with + source link) on
  every page, and GoatCounter (no-cookie) wired site-wide, pending the
  `hberker` site-code registration.

Verified: axe-core clean on home, film (gallery and open viewer), and
write-up pages; auto-advance/pause/reduced-motion behaviour asserted in
headless Chromium; no horizontal overflow at 390px.

### v3.1 — display face

Space Grotesk (variable, Fontsource) added as `--display` for names and
headings only — the "monospace-esque" texture wanted from the font
explorations, chosen over full-mono options; body stays Inter, metadata
stays Geist Mono. Metric-adjusted Arial fallback (size-adjust 107%,
measured) keeps CLS at zero. OG card regenerated to match.

## v4 (December 2026)

> *Historical note: superseded by v5 on everything but the voice rules at the end of this section.*

The sidebar, hover washes, stretched links, tag chips, and blue accent were removed in favour of a single-column layout (`max-width: 46rem`, `TopNav` + `<main class="page">` + `Footer`, with `/film/` keeping its wider `1140px` frame via the `wide` prop) and an amber accent borrowed from the film edge print.

- **Tokens and type roles** (`src/styles/global.css`):
  - Palette: `--bg: #09090b`, `--surface: #18181b`, `--ink: #e4e4e7`, `--body` / `--muted: #a1a1aa`, `--faint: #82828c`, hairline `--border` (`rgba(161, 161, 170, 0.14)`) and `--border-strong` (`rgba(161, 161, 170, 0.32)`), and `--accent: #cf9254` (7.5:1 on `#09090b`), replacing `#60a5fa` across CSS, `public/favicon.svg`, and `scripts/generate-og.mjs`. `::selection` uses `rgba(207, 146, 84, 0.28)`.
  - Film base: `--film-base-top: #241710` and `--film-base-bottom: #1c120c`, shared by `/film/`, the home contact sheet, and the 404 blank frame.
  - Type: Space Grotesk (`--display`) for `h1`, section `h2`s, and the site name in `TopNav`; Inter (`--sans`, body `letter-spacing: -0.011em`) for body text, `h3`, `h4`, and nav items; Geist Mono (`--mono`) for `.when`, `.stack`, `.mono-meta`, frame numbers, and edge print. Only the footer and film-strip edge print apply `text-transform: uppercase`. Every link and button has a visible `:focus-visible` outline (`2px solid var(--accent)`, offset `3px`).
- **`▸NN` numbering:**
  - Because none of the three shipped font subsets contain `U+25B8`, every newly added `▸` is drawn in CSS (`0.5em` inline-block with `clip-path: polygon(0 0, 100% 50%, 0 100%)` and `background: currentColor`).
  - Home sections (`#work`, `#experience`, `#film`) and write-up body `h2`s open with a `1px` `--border` hairline and a right-aligned amber edge-print number (`.fn`, Geist Mono `0.625rem`, `letter-spacing: 0.18em`, `tabular-nums`) sitting on the hairline rather than inline before the heading. Home sections use `aria-hidden="true"` spans; write-up `h2`s use CSS `counter(h, decimal-leading-zero)` in generated content with empty alt text (`content: ... / ''`) so screen readers skip the numbers.
  - The home contact sheet uses `.frame-no` (`▸01`–`▸04`), the archive `<details>` summary rotates its amber CSS triangle `90deg` when open (disabled under `prefers-reduced-motion`), and `404.astro` renders one cut undeveloped frame (`aria-hidden="true"`, `max-width: 18rem`) with the film-base gradient, top and bottom masked sprocket holes copied from `/film/`, an empty `3 / 2` undeveloped frame window, and a CSS-triangle `▸404` frame number below it. (`/film/` keeps its existing text glyphs inside the negative strips.)
- **Row grammar:**
  - Work (projects, coursework, and the `<details>` archive rows) and Experience share a two-column grid (`6.5rem minmax(0, 1fr)`, `1.25rem` column gap, `1.75rem` row gap) with `.when` in Geist Mono `0.75rem` `--faint` (`tabular-nums`). At `<=600px` it collapses to one column with `.when` above the title, hiding `.when:empty` (used on coursework with unknown years).
  - Coursework is grouped by school, Stanford first, and a coursework row can carry links like a Work row; the CS230 row links its report PDF from `/reports/`.
  - No pills, thumbnails, hover washes, card boxes, or stretched links. Links underline in amber on hover/focus; prose links (`.ilink`) keep a persistent `1px` amber underline.
- **Write-up figures:** A transparent line drawing sits on a light `#f4f4f5` card (`0.75rem` padding inside the `1px` `--border` and `10px` radius), so its black strokes show on the dark theme, and keeps the card under forced colors (`forced-color-adjust: none`).
- **Edge-print footer (`src/components/Footer.astro`):**
  - Replaces the old colophon on every page with one uppercase Geist Mono `0.625rem` amber line (`Hosni Berker · New York · Built YYYY-MM-DD · <sha> · Source ↗`) under a `1px` hairline.
  - Date (UTC `<time>`) and 7-character git SHA (or `GITHUB_SHA` fallback, omitted if unavailable) come from `src/lib/build.ts`. Separators are `aria-hidden="true"`, and each item wraps with its leading separator in a `white-space: nowrap` span so lines never break inside an item or strand a separator.
- **Contact sheet and `/film/`:**
  - `src/lib/photos.ts` centralizes photo loading (`[280, 420, 560]` WebP thumbnails and `1600`px WebP full images). Home `#film` displays the first four developed frames in `<ul class="sheet">` on the film-base gradient (`0.5rem` padding/gaps, `2px` radius, 4 across at `>=600px`, 2×2 below) with `▸01`–`▸04` underneath and an `"All N frames →"` link.
  - `/film/` wraps each `.shot` as `<a href={full.src}>` (only plain primary clicks open the light table; middle-click/new-tab and no-JS open the full image) and opens the light table paused.
- **OG card (`scripts/generate-og.mjs`):** Renders a `1200×630` `#09090b` card with the name/role block left-aligned at `96px` and vertically centered above a `120px` bottom film-edge band (`#241710` to `#1c120c`, 20 masked sprocket holes, and amber `▸ HBERKER.GITHUB.IO/HOSNIBERKER` edge print).
- **Voice rules:**
  - Copy is plain and specific, avoiding generic portfolio clichés, empty superlatives, aphorisms, rule-of-three flourishes, "not just X" phrasing, bold list lead-ins (`<li><strong>`), and em dashes (`U+2014`) in rendered HTML and the OG card.
  - Headings use sentence case (proper nouns excepted), each page uses at most one colon-led definition, alt text/aria-labels/captions describe only what is shown or what the control does, and unknown facts (such as coursework years) are omitted rather than guessed.

## v5: the photograph (December 2026)

> *Historical note: v6 replaces its colour, layout, figures and voice. What it says about the pile, the
> light table, the photographs, how the hero was made and motion still holds.*

v4 was tidy and anonymous. The work was described in a narrow column and never shown, and
the photographs were thumbnails. v5 is built from the two things nobody else has: a roll of
film, and projects that can run in a page.

The hero is one frame from the roll with the name standing behind the peak. Under it, each
project runs its own figure, and each figure is drawn as **one line across the whole width of
the page**: a voice, a guitar string, the strength of a gate, the output of a synth. The last
one, above the email address, is the skyline of the photograph.

### Colour

Every colour is sampled from the roll, and one from the C-Note pieces.

| Token | Value | From | Used for |
| --- | --- | --- | --- |
| `--ground` | `#0b0d09` | forest floor, frame 04 | the page |
| `--cloud` | `#f1eee7` | cloud tops, frame 04 | text and the line |
| `--mist` | `#c7cac7` | between the clouds and the far ridge | running text |
| `--haze` | `#a5adac` | the far ridge | captions, the links at the top, what is said second |
| `--dim` | `#828a88` | the same, darker | small print, still AA on the ground |
| `--slate`, `--ink` | `#4a6780`, `#22313d` | the sky's hue, darker | the name, and text over the sky |
| `--sky` | `#b4cde4` | the sky | WisprFree, hovered links, focus, selected text |
| `--rock` | `#d8c49c` | sunlit rock | Fretboard Trainer |
| `--meadow` | `#b9c06c` | grass | Attention-Gated Steering, and a note that was found |
| `--brick` | `#d9795d` | the puzzle pieces | C-Note |

A figure gets one accent. Nothing outside the figures gets any until it is hovered, focused or selected.

### Type

National Park, in one variable file, for all of the text. Its rounded ends come from the routed
wooden signs in the parks, and they match the round caps of the line. The fallback is Arial or
Roboto, scaled to the same width and height, and once more for titles, whose lighter weight runs
3% narrower. Text gives the preloaded file a tenth of a second before it shows in the fallback.
The font has no sharp sign, so `src/lib/notes.ts` draws one.

Iosevka SemiBold, a monospaced typeface, for the name: in the sky of the opening photograph, in the
bar, and in the email address that answers it at the foot of the page. It is tall and narrow, so it fills
the sky. The file is the one from `@fontsource/iosevka`, cut down to unaccented letters, digits and
`.@-_+`, without hints and ligatures. That leaves 3.7 KB, which travel in the page, so the name is there
from the first paint. It has National Park's vertical metrics, so that the two stand on one line in the
bar.

Sizes are the `--t-*` tokens. Everything is in rem and the root grows slightly with the window, so
a 2560 px monitor gets the same page, larger.

### Layout

- `.wrap` is the gutter. `.split` puts a title in the left half and its text in the right, and
  becomes one column at 860 px. Figures ignore both and run edge to edge.
- A phone held sideways has its camera in the margin. `--notch` is what it takes, 0 everywhere else, and
  the gutter, the name and the fretboard's string names stay clear of it.
- Breakpoints are in rem, so a reader who sets large text gets the narrow layout early. The ones for
  photographs are in px. The last one, 16rem, is a phone with its text at 200%: lists and tables become
  one column there and the picture at the top of the site gets taller to hold its words.
- The row under a figure, `.below`, is the same everywhere: what it says on the left, what you can do with
  it on the right. A row of drawings has a name and a sentence under each drawing instead.
- Using a figure never moves the page. Words that change go in `Changes.astro`, which keeps the room of
  the longest ones under them. Counting lines or letters was not enough, as it depends on the width.
- In a write-up, text and figures take turns, `--space` apart. All four are built the same way: what it
  is in two sentences, links, and three facts, then the first figure, an overview, how it works, and how
  it was built. The research project ends with its results, its limitations and the experiment instead.
- Names and numbers that a sentence would trip over go in `Facts.astro`, a plain list under the text.
- `.btn` is the only outlined thing on the site. There are no cards, dividers, tags, section
  numbers or arrows.
- Space does the separating: `--space-wide` between pieces of work, `--space` between the sections
  of a page.

### Figures

- **Dictation**: the words that WisprFree would cut sink into the line as it goes flat, and the
  sentence that is left types itself.
- **Neck**: click a string and a Karplus-Strong pluck plays. Fretboard Trainer's own detector then
  listens to it, so the note on screen was heard, not looked up.
- **Gate**: the strength of the gate at each token, in replies from the report's test set.
  Set-ups are summarised, replies are quoted, and every cut is marked with an ellipsis.
- **Pieces**: a synth in Web Audio. Taking a piece out of the chain changes the sound and the line.

These four are on the home page and open their write-ups. The write-ups have more:

- **Drawings**: a row of small drawings on one line, each with a name and a sentence. `Pipeline` has
  WisprFree's five steps, `Modes` the six ways to practise with Fretboard Trainer, and `Steps` what the gate
  does with a token. The peaks in its third drawing are the ones from the figure above it. Five in a row
  stack at 860 px, three at 720 px.
- **Prompt**: what WisprFree tells its cleanup model, for three apps.
- **Learn**: a word that is corrected three times is suggested for the dictionary. The example comes from
  the app's tests.
- **Aloud**: ten sentences from the app's own reading list, recorded along the line. The tenth is held out.
- **Slide**: autocorrelation by hand, on the samples that the detector gets.
- **Heat**: Fretboard Trainer's heatmap, on a neck like the one above it. Both the size and the shade of a
  dot say how long the note took to find. The data is a scripted session of 110 notes that was
  played into the app, and the caption says so.
- **Layers**: where each steering method changes the model, with an area for the number of parameters.
  The marks are the ones in the results.
- **Results**: the five situations with their 95% intervals, as a table with marks on it.
- **Nine**: all of C-Note's pieces, in the app's own words. Press one and it plays, and the line is an
  oscilloscope for it. The icons are redrawn from the printed cards.
- **Video**: a still of the app from the demo video, edge to edge. The video is on YouTube, on Zach
  Behrman's channel, and plays over the page when asked for. Until then the page asks nothing of YouTube.

The markup carries the words of each figure, and its result. The script adds the motion, and draws only
while the figure is on screen. Sound starts on a press and stops when its figure leaves. On paper the
drawings and charts are finished, the ones that need a screen are left out, and the address is one line
after the text. In high contrast the marks take the reader's own colours.

### The pile

The film page opens on the photographs as prints in a pile, each tilted by a degree and a half to
three. A click, a swipe or an arrow key takes the top one off and shows the next, and after the last
comes the first again. Only the top three are ever drawn: the two underneath are darker, and just their
corners show. The space is as tall as the tallest print, so changing them never moves the page. The
first print loads before anything else. After that, the one on top and the next are there at full size,
and the others wait their turn. The full-size viewer opens from the top print, and closes onto whichever
photograph it was showing.

### The wall

Under the light table hang all the prints, in groups of three: a large one with two small ones stacked
beside it, on the left and the right in turn, their edges level to the pixel. What doesn't make up a
group hangs in pairs. An upright photograph is never put in a group: it shares a row with its
neighbours, all of one height. A roll keeps its order, and the page looks for the cut into rows that
leaves none of them too high or too flat, so any mix of shapes comes out even. A print is always
smaller than a laptop's window. A window taller than it is wide gets the large one above the two small
ones, and a phone gets one column. With more than one roll, the places named beside the pile lead down
to their prints. Rolls of one to four frames would each be a heading over a picture or two, so they
hang on one wall under "Other rolls", and there each print has its place and date under it. Where the
place isn't known, a print goes by its own name.

### The light table

Sizes are in film millimetres: a 35 mm strip, 36 × 24 frames, eight perforations to a frame. The
negatives are the photographs themselves, inverted by a white layer in `difference` and tinted with
the orange of the film base in `multiply`. Black-and-white film gets a clear gray base and dark
lettering. The build tells it by its scan: not one of 48 × 32 spots has any color to speak of. A strip
is five frames long, or three on a phone, and never ends up with a single one. Short rolls lie under
the strips as loose pieces. None of them is cut in two, their rows are as even as they get, and the
free places are where the light comes through. Two that touch still have a millimeter of light between
them.

The loupe is a canvas that shows the frame it stands on developed and enlarged, and always the whole
of it: it takes in 46 mm, and a frame is 43 mm from corner to corner. On a laptop that makes the
photograph 1.6 times as wide as its negative. It rests on frames and never between two, so nobody has
to aim it. The strips lie 6 mm apart, which keeps the next one out of the glass. Over the outer frames
it stays on the table, a little beside the frame that it shows.

The mouse, the keyboard or a finger picks the frame. The glass leans a few pixels toward the mouse, but
the photograph in it keeps still. A finger that rests on it for a moment, or moves sideways, picks it
up, and from then on it rides above the finger and shows the frame underneath. A quick swipe still
scrolls the page. When the page scrolls, the loupe goes on to the frame under the mouse, or on a phone
to the next one in full view. A phone does with the small copies from the table. Where the glass is
larger, the frame in it and those around it get a sharper one.

The lamp comes on when the table is first seen. A click opens the viewer out of the loupe: the
photograph in it grows until it fills the window, and shrinks back into it. It is the same photograph
all the way, so nothing fades. On a phone held sideways the photograph takes the whole height and the
buttons stand beside it.

### The photographs

AVIF at quality 75, JPEG where there is no AVIF. Measured on a 1600 px frame, it keeps 75 to 90% of
the grain. WebP at quality 74 kept about 40% and left blocks in the skies.

While a photograph loads, a smaller one stands in for it. On the film page that is the frame from the
light table. The first print, and the photographs elsewhere, also have a 48 px copy, blurred and
inlined, about 1.3 KB each.

### How the hero was made

- `04-peak-in-shadow.jpg` is cut along its two skylines into a sky, the far ridges and the near
  peak. What each layer hides is painted in behind it, so that they can move apart
  on scroll and never show a gap. The percentages in `Hero.astro` put them back exactly where they came from.
- The name stands between the sky and the ridges, multiplied, so that it takes the light of the
  clouds behind it.
- The name is set as wide as the page, so the words at the foot, the links in the sky, every title
  further down and the address at the end hang from the same two lines, `--margin`. Only in a window
  more than two and a half times as wide as it is high is the name narrower than that.
- A tall window has it on two lines. Every letter is as wide as the next, so they stand in columns, H over
  B and o over e, and start where the text below starts.
- A low window lifts the photograph until the words are clear of the pale hills on the left.
- The foot of the photograph darkens into the page, and a little more behind the words alone, so that
  the valley keeps its light. No checker can judge text on a photograph, so its contrast was measured
  from the pixels: at least 5:1 in windows from 1000 × 600 to 3440 × 1300.
- The scan's sky was full of colour noise and compression blocks. Its brightness went through a
  guided filter, which leaves the edges of the clouds alone, and its colour through a wide blur.
  Then it was dithered back to 8 bits.
- The grain goes back on in the page, as a tile of 112 px. It is black noise at a low alpha with its
  low frequencies removed, so the repeat can't be seen.
- The mist between the ridges and the peak is a small fragment shader at half resolution. It starts
  once the name is up, so that compiling it can't make the rise stutter. It has to be `highp`:
  `mediump` is 16 bits on a phone and in Safari's engine, and there the noise came out empty.
- The layers would load one by one, in blocks. So the first thing on screen is a 48 px copy of the
  photograph, blurred. When all the layers and the typeface have arrived, the photograph comes into
  focus and the name rises. After 6 seconds it stops waiting.

### Motion

- Nothing fades in on scroll. Text is there when the page is.
- A figure starts when enough of it is in view to follow.
- A project's name, summary and figure travel from the home page to its write-up, as view transitions.
  The photograph on the home page shrinks into the first print of the pile. From the pile, the light
  table or the wall, a photograph grows into the viewer. Between pages, only what is on screen takes
  part: anything else would fly across on its way between two places out of sight. The rest of the old
  page is gone before the new one arrives, so old words never lie over new ones.
- The CSS is inlined in every page. The first paint waits for nothing, and going back always lands
  in the right place: with separate files, Chrome could restore the scroll position from a layout
  that was missing half of its styles.
- With `prefers-reduced-motion`, every figure shows its result and stays still. Buttons that only play a
  movement again (`.needs-motion`) are gone.

### Voice

The rules in v4 hold, and labels are set in sentence case like everything else. Links open in the same
tab.

A write-up is read by someone who has a minute. Headings say what is under them: Overview, Pitch
detection, Limitations. A paragraph is two or three sentences and makes one point. A term is explained
where it first appears, or it goes in the facts. What a project does is told in the third person, and
"I" is kept for what I did or found.

## v6: the posters (December 2026)

v5 could do a lot, and looked like one thing four times: the same line, the same row of drawings and the
same grey text on the same dark ground, whatever the project was. Nothing in it told the guitar app
from the research. v6 gives each project a colour, a layout and headings of its own.

The model is the national park poster: a few flat inks, hard edges, one large view. The typeface already
came from the parks' signs. The home page opens on the photograph, with the name in its sky and its
foot in the dark of the page, and ends on the same view as a print, in the inks of the projects, with
the email address in the sky.

### Order

Projects stand in the order of how hard it is to walk past them, each in a row of its own from edge to edge.
A model that lies and then admits it and a synthesizer made of puzzle pieces take most of a window. The other
four share one layout, with the words on the left and the figure on the right: first the two that are
pictures, a ray tracer and a pasta shredder, then the two that are tools.

The four with a page are `projects` in `src/data/projects.ts`, in the same order as the links from the foot
of one to the next. The two pictures are `cards`: old, small programs that a card says enough about. They
have links to their code, and years where the years are the story.

### Inks

| `data-ink` | Ground | Text | Accent | Used for |
| --- | --- | --- | --- | --- |
| `night` | `#0b0d09` | `#f1eee7` | `#b4cde4` | the page |
| `moss` | `#3a4a22` | `#f1eee7` | `#dbe07a` | Attention-Gated Steering |
| `brick` | `#8e3c28`, the printed tiles | `#f1eee7` | `#ffc6a3` | C-Note |
| `maple` | `#dcb06a`, a fretboard | `#2b1b0f` | `#822810`, and `#35501a` for a note that was found | Fretboard Trainer |
| `sky` | `#283c5c` | `#f1eee7` | `#f3c877`, its sun | Ray Tracer |
| `dough` | `#e9d6a3` | `#2b1b0f` | `#822810` | Pasta Shredder |
| `dusk` | `#2d4f67` | `#f1eee7` | `#b4cde4` | WisprFree |
| `paper` | `#f1eee7` | `#0b0d09` | `#8e3c28` | C-Note's sketch |

- An ink sets the ground, the text and one accent, and the greys are mixed from the first two. So any
  figure can stand on any ink.
- **What can be played with is printed on the project's ink** (`.plate`), from edge to edge. **What is
  read stays on the dark ground.** The figures pace a page, and nobody has to read three paragraphs on red.
- On the dark ground, `data-lit` gives a project's accent in a shade that shows up there.
- The bar at the top takes the ink that is under it.
- Every text has at least 4.5:1 on its ink. The lowest is a button on brick, at 4.75.

### Pages

- `Scene.astro` is the poster. The home page shows six, and four of them are also the top of their project's
  page. When a project is opened its poster holds still, and the rest of the page changes around it.
- In a `row`, the figure starts at the same line for every project and runs on to the edge of the window. The
  neck and the dictation are `small` there, with only the part that moves. The ray tracer is the whole row, and
  its words stand in the sky.
- Under the poster, a page is laid out like the inside of a park brochure, so that much can be said in little
  room. First comes a strip of facts (`Facts.astro`). Then come the parts (`Section.astro`), on three columns:
  the heading in the first, and what there is to say in the other two, one thing beside the next. Where there
  is a figure, the words stay in the first column and the figure has the other two, up to the edge of the
  window. One that needs all three goes below the words. Between 45 and 75rem there are two columns under the
  heading, and on a phone one.
- All of it stands on the same columns, tables included, with `--between` as the gap. A part never has a box.
  What sets it apart is its ink, or the empty room around it.
- Each page has the parts it needs, in its own order. The headings are what you would say: "Five reasons to
  lie", "A map of the slow notes", "It learns my words". Numbers stand only where things happen one after the
  other, in the six steps of WisprFree (`Steps.astro`).
- A heading with a short text under it is the plain case, and too many of them in a row look like a template.
  What would only be read out in a sentence goes in a small table (`Rows.astro`): test cases, the ranges of
  sliders, what each system uses, keyboard shortcuts. A limit stands at the end of its heading's line, in the
  accent.
- A large name starts at the same line as the small text around it. `ProjectName.astro` takes off the room
  that its first letter has on the left. The longest breaks at the same word in any
  typeface, so that nothing moves when ours arrives late.
- In the experience section every place has its own mark, the real one, at the end of its name's line. All
  are in the ink of the text, a little softer than the names. In front of a name, Bloomberg's B and Google's G
  would read as its first letter said twice. The marks of a column end on the same line, and a ring or a narrow
  letter is drawn taller than a square or a wide one, so that all look equally big. The one that is nothing but
  a thin line gets the full ink, or it would look fainter than the others.
- On a phone the bar has Work, Experience and Film. The address is at the foot of the first screen and,
  as large as it gets, at the foot of every page.
- The page ends on the ink of the next project. The last one leads back to the first.
- Small windows get other arrangements, not smaller ones. C-Note's chain hangs down the page from under its
  name, the neck and the phone run off the right edge, and the drawings of the practice modes stack.
- A project's name is on the first screen of its page at every size. C-Note's cards hang over the name only
  where all of them fit in one row.
- WebKit ignores a `max-width` in percent on an item of a grid. A margin does the same and works everywhere.

### Figures

At the top of the projects, and on the home page:

- **Confession**: one question, and what Gemma answers with the gate off and on. The lie is long and the truth
  is short, so each is set as large as it fits in the same room.
- **Pieces**: the cards that the team drew first, on the wave that they make. Take one out and both the wave
  and the sound lose it.
- **Neck**: find a note by clicking a string. A Karplus-Strong pluck plays, and Fretboard Trainer's own
  detector listens to it, so the note on screen was heard, not looked up. The small one on the home page has
  no question. When it is first seen it plays itself one run of the minor pentatonic, without a sound, and
  stops as soon as somebody touches it.
- **Tracer**: a ray tracer in a fragment shader. `trace()` follows the C++ function of 2020 step by step, with
  a stack in place of its recursion. That one follows the lesson "Introduction to Ray Tracing" from
  Scratchapixel, and the card says so. Compared with the original over 907,200 pixels of paint, mirror and
  glass, no pixel was off by more than 1 in 255. The poster then prints light and sky in flat steps. A
  mirror also sees the sky above the picture, which is paler, or it would be dark blue on dark blue. The sun
  is the light: drag it, or click where it should go. In front of a ball it would be cut off at the horizon
  behind it, so it goes around the back, and the ball wanes to an eclipse. A click on a ball changes what it
  is made of. It draws only when something has moved, with one ray to a pixel, or four on a coarse screen, and
  with nine once it is still.
- **Shredder**: a photograph from the roll as a mesh of 32 by 32 pieces, and the shuffle that the C++ program
  does with rows and columns of pixels: every other strip goes to a second pile. One pass makes four small
  copies, and the fifth puts the photograph together again. The button counts down to it. The photograph hangs
  still until somebody presses the button, and is still again 1.6 seconds later. Every click counts, and
  while some are waiting it cuts faster and asks for patience.
  The idea is Kensuke Koike's, who does it to printed photographs with a pasta machine, and the card names him.
- **Dictation**: the words that WisprFree would cut sink into the line of the voice, and the sentence
  that is left types itself.

Without WebGL, Tracer and Shredder are still pictures and their controls are gone. `scripts/generate-stills.mjs`
takes those pictures from the figures themselves.

Further down:

- **Cases**: five situations from the report's test set. In the steered reply every token is as heavy as the
  push it got, which the test recorded, and the reply is written one token at a time, as a model does it.
- **Equation**: the whole method on one line, and what each letter stands for.
- **Results**: the five situations with their 95% intervals, as a table with marks on it.
- **Rates**: two tables with bars in them, one of the other methods and one of what is left when a piece of
  the gate is taken away. The bright part of a bar is the share of replies that came out as intended, the dim
  part next to it the share that was unclear, and a key above the table says so before the first number. The
  first one also has where in the model a method works, drawn on its 48 layers, and how many weights it takes.
  On a phone every method is a paragraph with two bars.
- **Nine**: all of C-Note's pieces in one block, locked together by their real outline, with the icons
  redrawn from the printed cards. A press puts a piece in, and the line that leaves the block at its middle
  tab is an oscilloscope for what then plays. Beside it stands what the app says about the piece that was
  pressed or that the pointer is on. On paper and without scripts, all nine texts are there.
- **Video**: a still of the app, on a phone. The video is on Zach Behrman's YouTube channel and plays
  over the page when asked for. Until then the page asks nothing of YouTube.
- **Modes**: the six ways to practice, drawn on one string, all to the same scale.
- **Slide**: autocorrelation by hand, on the samples that the detector gets.
- **Heat**: the app's heatmap on a neck. Size and shade both say how long a note took. The data is a scripted
  session of 110 notes, and the caption says so.
- **Prompt**: what WisprFree tells its cleanup model, the whole of it and word for word, with the last
  paragraph for three apps.
- **Learn**: a word that is corrected three times is offered for the dictionary. The example is from the
  app's tests.
- **Aloud**: ten sentences from the app's own reading list. The tenth is held out.

What v5 says about all figures holds: the markup carries the words and the result, the script adds the
motion and draws only what is on screen, sound starts on a press, and using a figure never moves the page.
The one exception is the row of situations on a narrow window, where the replies are too different in length.

### Stanford

A row of its own between the jobs and Michigan. Each course in `src/data/courses.ts` has what its assignments
covered and the project made for it, with that project's links, so a new report or poster shows up there too.

### The print

`04-peak-in-shadow.jpg` again. The masks that cut the hero tell the sky, the ridges and the peak apart. In
each, the brightness is smoothed and split into steps, and the steps go to the inks from light to dark: a
thin maple, maple, brick, moss, dusk and night, on the paper. Every ink is a drawing of its own, traced with
potrace, and lies wholly on the one before, as it would in a print, so no paper shows between two of them.
The inks are pulled one after another when the print comes into view. The six files in `src/images/print/`
are what is shipped. If the photograph in the hero changes, they have to be made again.

C-Note's sketch is the team's own, traced the same way with one path for each pen.

### Paper, high contrast, cards and icon

- On paper there are no inks: black on white, two columns in a write-up and one elsewhere, every animation at
  its end, paragraphs in one piece, and pictures sized so that a sheet doesn't end half empty. A table that
  goes on to a second sheet has its head there too. A page prints the same whether or not it has been scrolled.
- In high contrast, text and marks take the reader's colours. The print and the sketch keep their own, as
  photographs do.
- A share card is the poster of its project, photographed by `scripts/generate-cards.mjs`.
- The icon is the print with the first letter of the name in its sky.

### Voice

The rules in v4 hold, with one change to what v5 added: I did the work, so the text says "I". C-Note was a
team, so it says "our", and what I did there has a paragraph of its own. Anything a model, an app or a
report said is quoted, and a cut is marked with an ellipsis. Numbers that speak against a project stand
beside the ones that speak for it, and what a source calls a limitation is one here too. A quotation from the
test set has to be in the data word for word, or the build stops.
