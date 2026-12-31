# Film

Every folder in here is a roll, and every image in a folder is a frame. Both appear on
`/film/` by themselves: in the pile at the top, on the light table as negatives, and below it
as prints. The page opens on the first frame of the first roll. The home page counts the
frames too, and shows that same photograph, which is named in `src/components/FilmTeaser.astro`.

## Adding a roll

1. Make a folder, such as `hudson-valley-2026/`.
2. Put the scans in it at full size. `.jpg`, `.jpeg`, `.png`, `.webp` and `.avif` all work.
   The site makes its own sizes from them, so nothing is shipped at full weight.
3. Number the files in the order you want: `01-river-bend.jpg`, `02-red-barn.jpg`.
4. In `src/data/film.ts`, add the roll to `rolls` with its place and date. A roll that isn't
   listed still appears, titled after its folder. In a roll of one to four frames, each print
   goes by its own file name instead.
5. In the same file, add a line to `alts` for each frame that says what is in the picture.
   Without one, the file name is used.

Any number of frames works, lying or upright: the prints find their rows by themselves. On the
light table a strip is five frames long, so a roll of 5, 10 or 15 fills it. Rolls of one to four
frames come last. They lie on the light table as loose pieces, and their prints hang on one wall,
each with its place and date under it.

Black-and-white film is found by its pictures: it lies on the light table on a clear base instead
of an orange one, and under the loupe its edge is lettered in gray.

## What the site makes

- **Prints and the viewer**: AVIF at quality 75, up to 2000 pixels wide, with a JPEG for
  browsers without AVIF. WebP at the same size smooths the grain into blocks.
- **The light table**: small WebP copies. The browser turns them into negatives.

The hero is three layers cut from `mount-rainier-2025/04-peak-in-shadow.jpg`. They don't
follow the scan by themselves. [`design/DESIGN.md`](../../design/DESIGN.md) says how they
were made.
