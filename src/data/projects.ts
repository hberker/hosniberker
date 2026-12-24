import { withBase } from '../lib/url';

export interface ProjectLink {
  label: 'Code' | 'Try it' | 'Video' | 'Product site' | 'Report (PDF)';
  href: string;
}

export interface Project {
  slug: string; // write-up route /projects/<slug>/
  name: string;
  year: string; // '' when unknown
  kind: string; // whose work it was, among the facts on a write-up
  school?: string;
  summary: string; // home page, top of the write-up and meta description
  stack: string[];
  links: ProjectLink[];
  writeup?: boolean;
  ink?: 'moss' | 'brick' | 'maple' | 'dusk'; // the colour it is printed on, in global.css
}

export const projects: Project[] = [
  {
    slug: 'attention-gated-steering',
    name: 'Attention-Gated Steering',
    year: '2026',
    kind: 'Course project, Stanford University',
    school: 'Stanford University',
    ink: 'moss',
    summary:
      'Language models can lie when a situation rewards it. For Stanford’s CS230 I trained a small gate that steers a frozen Gemma 3 12B toward the truth, or toward lying, one token at a time. In situations it had never seen, honest replies went from 11.4% to 55.3%.',
    stack: ['PyTorch', 'Hugging Face', 'Gemma\u00a03\u00a012B'],
    links: [
      { label: 'Report (PDF)', href: withBase('/reports/attention-gated-steering.pdf') },
      { label: 'Code', href: 'https://github.com/hberker/cs230' },
    ],
    writeup: true,
  },
  {
    slug: 'cnote',
    name: 'C-Note',
    year: '2023',
    kind: 'Team capstone, University of Michigan',
    ink: 'brick',
    summary:
      'Our capstone at Michigan was a synthesizer made of puzzle pieces. Middle schoolers snap them into a chain and point a phone at it, and the app turns the chain into sound.',
    stack: ['Unity', 'C#', 'ARKit', 'FMOD'],
    links: [
      { label: 'Video', href: 'https://www.youtube.com/watch?v=_3GZqrv8ZNE' },
      { label: 'Code', href: 'https://github.com/Jableman19/CNote' },
      { label: 'Product site', href: 'https://piyawatm.wixsite.com/c-note' },
    ],
    writeup: true,
  },
  {
    slug: 'guitar-trainer',
    name: 'Fretboard Trainer',
    year: '2026',
    kind: 'Personal project',
    ink: 'maple',
    summary:
      'Guitar practice drills that listen through the microphone. It hears the note you played, checks it and moves on, so your hands stay on the guitar.',
    stack: ['JavaScript', 'Web Audio API'],
    links: [
      { label: 'Try it', href: 'https://hberker.github.io/guitar-app/' },
      { label: 'Code', href: 'https://github.com/hberker/guitar-app' },
    ],
    writeup: true,
  },
  {
    slug: 'wisprfree',
    name: 'WisprFree',
    year: '2026',
    kind: 'Personal project',
    ink: 'dusk',
    summary:
      'Every good dictation tool I tried wanted my audio in someone else’s cloud. This one runs on my own machine. I press Ctrl+Space, talk, press it again, and the cleaned-up text lands in whatever app is in front.',
    stack: ['Python', 'faster-whisper', 'Ollama', 'Electron'],
    links: [{ label: 'Code', href: 'https://github.com/hberker/WisprFree' }],
    writeup: true,
  },
  {
    slug: 'quantum',
    name: 'Quantum constraint solver',
    year: '',
    kind: 'Coursework',
    school: 'University of Michigan',
    summary:
      'Converts Boolean satisfiability problems into circuits for Grover’s search algorithm and runs them on IBM Quantum hardware.',
    stack: ['Python', 'Grover’s algorithm', 'IBM Quantum'],
    links: [],
  },
  {
    slug: 'search',
    name: 'Distributed search engine',
    year: '',
    kind: 'Coursework',
    school: 'University of Michigan',
    summary:
      'A search engine for more than six million Wikipedia documents. It crawls and parses pages, builds an inverted index with MapReduce and ranks results with PageRank.',
    stack: ['Python', 'MapReduce', 'PageRank'],
    links: [],
  },
  {
    slug: 'os',
    name: 'Operating system libraries',
    year: '',
    kind: 'Coursework',
    school: 'University of Michigan',
    summary:
      'A thread library, a virtual memory pager and a multithreaded network file system, written in C++.',
    stack: ['C++', 'concurrency', 'virtual memory'],
    links: [],
  },
];

/** The projects with a page of their own, in the order the site shows them. */
export const writeups = projects.filter((p) => p.writeup);
