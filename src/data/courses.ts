import type { Slug } from './projects';

export interface Course {
  code: string;
  name: string;
  url: string;
  when: string;
  text: string;
  project: Slug; // what I made for it, linked with everything that belongs to it
}

/** At Stanford, the latest first. */
export const courses: Course[] = [
  {
    code: 'CS230',
    name: 'Deep Learning',
    url: 'https://cs230.stanford.edu',
    when: 'autumn 2026',
    text: 'The assignments went from backpropagation in NumPy to a transformer, by way of a U-Net and an LSTM that improvises jazz.',
    project: 'attention-gated-steering',
  },
];
