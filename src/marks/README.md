# Marks

The marks of the places in the experience section, each as one shape in the ink of the text.
`src/lib/marks.ts` says how tall each is drawn, so that all of them look equally big.

They belong to the companies and universities, and are only here to say where I worked and
studied. To take one out, delete its `mark` in `src/data/experience.ts`, or on Stanford's line in
`src/components/Experience.astro`.

| File | Where the shape is from |
| --- | --- |
| `bloomberg.svg` | redrawn from the picture Bloomberg uses for itself on GitHub |
| `google.svg` | the four parts of the G joined into one, from [`@iconify-json/logos`](https://www.npmjs.com/package/@iconify-json/logos) |
| `techsmith.svg` | redrawn from the picture TechSmith uses for itself on GitHub |
| `vectorworks.svg` | [`simple-icons`](https://www.npmjs.com/package/simple-icons) |
| `fraunhofer.svg` | [`simple-icons`](https://www.npmjs.com/package/simple-icons) |
| `stanford.svg` | redrawn from the one-color S that Stanford groups use on GitHub |
| `michigan.svg` | the university library's own components, [`@umich-lib/components`](https://www.npmjs.com/package/@umich-lib/components) |

Each was laid over the original and compared.
