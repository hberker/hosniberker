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
}

export const projects: Project[] = [
  {
    slug: 'wisprfree',
    name: 'WisprFree',
    year: '2026',
    kind: 'Personal project',
    summary:
      'An offline dictation app for macOS, Windows and Linux. Whisper transcribes speech, a local language model edits the text, and the result is typed at the cursor in any app.',
    stack: ['Python', 'faster-whisper', 'Ollama', 'Electron'],
    links: [{ label: 'Code', href: 'https://github.com/hberker/WisprFree' }],
    writeup: true,
  },
  {
    slug: 'guitar-trainer',
    name: 'Fretboard Trainer',
    year: '2026',
    kind: 'Personal project',
    summary:
      'A web app for learning the guitar fretboard. It asks for a note, listens through the microphone, checks the pitch and moves on, so both hands stay on the guitar.',
    stack: ['JavaScript', 'Web Audio API'],
    links: [
      { label: 'Try it', href: 'https://hberker.github.io/guitar-app/' },
      { label: 'Code', href: 'https://github.com/hberker/guitar-app' },
    ],
    writeup: true,
  },
  {
    slug: 'attention-gated-steering',
    name: 'Attention-Gated Steering',
    year: '2026',
    kind: 'Course project, Stanford University',
    school: 'Stanford University',
    summary:
      'A small trained gate that steers a frozen language model toward honesty or toward lying, one token at a time. Built for Stanford’s CS230, it raised honest replies in unseen situations from 11.4% to 55.3%, against 50.7% for the best baseline.',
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
    summary:
      'An augmented-reality app that teaches sound design to middle-school students, built with a team as our capstone at Michigan. Students connect physical puzzle pieces into a chain, and the app turns the chain into sound.',
    stack: ['Unity', 'C#', 'ARKit', 'FMOD'],
    links: [
      { label: 'Video', href: 'https://www.youtube.com/watch?v=_3GZqrv8ZNE' },
      { label: 'Code', href: 'https://github.com/Jableman19/CNote' },
      { label: 'Product site', href: 'https://piyawatm.wixsite.com/c-note' },
    ],
    writeup: true,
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
