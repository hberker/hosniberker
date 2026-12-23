import { withBase } from '../lib/url';

export interface ProjectLink {
  label: 'Code' | 'Try it' | 'Video' | 'Product site' | 'Report (PDF)';
  href: string;
}

export interface Project {
  slug: string; // write-up route /projects/<slug>/
  name: string;
  year: string; // '' when unknown
  kind: string; // write-ups say "<kind>, <year>."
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
      'Offline dictation for macOS, Windows and Linux. Whisper transcribes, a local LLM tidies the text, and the result is typed at the cursor.',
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
      'Guitar practice drills that listen through the microphone. It hears the note you played, checks it and moves on, so your hands stay on the guitar.',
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
    kind: 'Coursework at Stanford',
    school: 'Stanford University',
    summary:
      'My final project for Stanford’s CS230. A small attention gate steers a frozen Gemma 3 12B to lie or to tell the truth, token by token. It made 55.3% of replies honest in scenarios it never trained on, against 50.7% for the best baseline.',
    stack: ['PyTorch', 'Hugging Face', 'Gemma 3 12B'],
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
    kind: 'Team capstone',
    summary:
      'Our AR/VR capstone at Michigan. Middle schoolers snap physical puzzle pieces into a chain, and an iOS app turns the chain into sound.',
    stack: ['Unity', 'C#', 'ARKit', 'FMOD'],
    links: [
      { label: 'Video', href: 'https://www.youtube.com/watch?v=ISGjMeqMMFM' },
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
      'A search engine over 6M+ Wikipedia documents, with crawling, parsing, a MapReduce-built inverted index and PageRank ranking.',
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
      'Turns Boolean satisfiability problems into Grover search circuits and runs them on IBM Quantum hardware.',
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
      'A thread library, a virtual-memory pager and a multithreaded network file system, in C++.',
    stack: ['C++', 'concurrency', 'virtual memory'],
    links: [],
  },
];

/** The projects with a page of their own, in the order the site shows them. */
export const writeups = projects.filter((p) => p.writeup);
