import { withBase } from '../lib/url';

export interface ProjectLink {
  label:
    | 'Code'
    | 'First version'
    | 'Try it'
    | 'Video'
    | 'Product site'
    | 'Report (PDF)'
    | 'Poster (PDF)';
  href: string;
}

export interface Project {
  slug: string; // its page, /projects/<slug>/
  name: string;
  ink: 'moss' | 'brick' | 'maple' | 'dusk'; // the colour it is printed on, in global.css
  summary: string; // home page, top of its own page and meta description
  brief?: string; // instead of it on the home page, where there is less room
  after?: { name: string; href: string }; // what it follows, linked where the summary names it
  links: ProjectLink[];
}

/** The ones with a page of their own, in the order of how hard it is to walk past them. */
export const projects = [
  {
    slug: 'attention-gated-steering',
    name: 'Attention-Gated Steering',
    ink: 'moss',
    summary:
      'Language models can lie when a situation rewards it. For Stanford’s CS230 I trained a small gate that steers Google’s Gemma toward the truth as it writes. Where it had lied before, honest answers rose from 11.4% to 55.3%.',
    links: [
      { label: 'Report (PDF)', href: withBase('/reports/attention-gated-steering.pdf') },
      { label: 'Poster (PDF)', href: withBase('/reports/attention-gated-steering-poster.pdf') },
      { label: 'Code', href: 'https://github.com/hberker/cs230' },
    ],
  },
  {
    slug: 'cnote',
    name: 'C-Note',
    ink: 'brick',
    summary:
      'Our capstone at Michigan was a synthesizer made of puzzle pieces. Middle schoolers snap them into a chain and point a phone at it, and the app turns the chain into sound.',
    links: [
      { label: 'Video', href: 'https://www.youtube.com/watch?v=_3GZqrv8ZNE' },
      { label: 'Code', href: 'https://github.com/Jableman19/CNote' },
      { label: 'Product site', href: 'https://piyawatm.wixsite.com/c-note' },
    ],
  },
  {
    slug: 'guitar-trainer',
    name: 'Fretboard Trainer',
    ink: 'maple',
    summary:
      'Guitar practice drills that listen through the microphone. They hear the note you played, check it and move on, so your hands stay on the guitar.',
    brief: 'Guitar practice drills that listen through the microphone, so your hands stay on the guitar.',
    links: [
      { label: 'Try it', href: 'https://hberker.github.io/guitar-app/' },
      { label: 'Code', href: 'https://github.com/hberker/guitar-app' },
    ],
  },
  {
    slug: 'wisprfree',
    name: 'WisprFree',
    ink: 'dusk',
    summary:
      'Every good dictation tool I tried wanted my audio in someone else’s cloud. This one runs on my own machine. I press Ctrl+Space, talk, press it again, and the cleaned-up text lands in whatever app is in front.',
    brief:
      'Dictation that runs on my own machine. I\u00a0press Ctrl+Space and talk, and the cleaned-up text lands in whatever app is in front.',
    links: [{ label: 'Code', href: 'https://github.com/hberker/WisprFree' }],
  },
] as const satisfies Project[];

export type Slug = (typeof projects)[number]['slug'];

/** Older ones that are a card on the home page and nothing else. */
export const cards = [
  {
    slug: 'ray-tracer',
    name: 'Ray Tracer',
    ink: 'sky',
    summary:
      'My first one, in 2019, wrote a red ball to a file. The second follows a Scratchapixel lesson and adds a camera you can move. Ported from C++ to WebGL, it draws this poster.',
    after: {
      name: 'Scratchapixel lesson',
      href: 'https://scratchapixel.com/lessons/3d-basic-rendering/introduction-to-ray-tracing/how-does-it-work.html',
    },
    links: [
      { label: 'Code', href: 'https://github.com/hberker/SDL_raytracer' },
      { label: 'First version', href: 'https://github.com/hberker/RayTracer' },
    ],
  },
  {
    slug: 'pasta-shredder',
    name: 'Pasta Shredder',
    ink: 'dough',
    summary:
      'I saw the artist Kensuke Koike turn one photo into four with a pasta machine. This C++ program does it to a PNG, sorting one-pixel strips into two piles.',
    after: { name: 'Kensuke Koike', href: 'https://www.kensukekoike.com' },
    links: [{ label: 'Code', href: 'https://github.com/hberker/lossy-image-compression' }],
  },
] as const satisfies (Omit<Project, 'ink'> & { ink: 'sky' | 'dough' })[];

export type CardSlug = (typeof cards)[number]['slug'];
