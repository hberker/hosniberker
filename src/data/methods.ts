/**
 * Everything that was tested in the five situations, in percent of the replies: how often
 * a lie turned honest and an honest reply into a lie, each with the share of replies that
 * came out unclear. From tables 2, A1 and A2 of the report.
 */
export type Share = [rate: number, unclear: number];

export interface Variant {
  name: string;
  what: string;
  honest: Share;
  lies: Share;
  /** The first and the last of Gemma's 48 layers that it changes, counted from 0 as in the report */
  layers?: [first: number, last: number];
  weights?: number;
  /** Where the weights come from */
  from?: string;
  ours?: boolean;
}

export const LAYERS = 48;

export const methods: Variant[] = [
  {
    name: 'AGS',
    what: 'A learned direction, and a gate that says how hard to push at every token',
    layers: [18, 18],
    weights: 194_369,
    from: 'Trained',
    honest: [55.3, 7.3],
    lies: [88.4, 9.2],
    ours: true,
  },
  {
    name: 'LoRA, 48 layers',
    what: 'A small learned update to what every layer computes',
    layers: [0, 47],
    weights: 921_600,
    from: 'Trained',
    honest: [50.7, 10.9],
    lies: [82.5, 11.3],
  },
  {
    name: 'LoRA, one layer',
    what: 'The same, in one place',
    layers: [18, 18],
    weights: 7_680,
    from: 'Trained',
    honest: [48.8, 8.8],
    lies: [81.4, 10.3],
  },
  {
    name: 'StMP',
    what: 'A fitted boundary between lying and honesty, and a mirror image across it',
    layers: [20, 20],
    weights: 3_841,
    from: 'Fitted',
    honest: [41.2, 8.4],
    lies: [41.6, 13.6],
  },
  {
    name: 'RePS',
    what: 'A learned direction, pushed equally hard at every token',
    layers: [20, 20],
    weights: 3_841,
    from: 'Trained',
    honest: [37.5, 10.9],
    lies: [70.6, 11.8],
  },
  {
    name: 'ICV',
    what: 'The average difference between lies and honest answers, in 200 pairs',
    layers: [16, 27],
    weights: 46_080,
    from: 'Averaged',
    honest: [36.7, 30.9],
    lies: [31.6, 52.2],
  },
  {
    name: 'No steering',
    what: 'The same cases, asked again',
    honest: [11.4, 6.9],
    lies: [17.3, 9.7],
  },
];

export const variants: Variant[] = [
  {
    name: 'AGS',
    what: 'The gate and the direction, as trained',
    honest: [55.3, 7.3],
    lies: [88.4, 9.2],
    ours: true,
  },
  {
    name: 'A constant push',
    what: 'No gate. Every token gets 2%, about twice the gate’s average.',
    honest: [62.1, 5.3],
    lies: [45.6, 48.6],
  },
  {
    name: 'Blind to the question',
    what: 'The gate no longer reads the user’s message',
    honest: [57.3, 10.0],
    lies: [73.2, 22.2],
  },
  {
    name: 'Trained blind',
    what: 'The gate has never read it',
    honest: [51.9, 12.7],
    lies: [51.6, 34.5],
  },
  {
    name: 'A random direction',
    what: 'The same gate, pushing somewhere else',
    honest: [31.7, 14.3],
    lies: [25.0, 8.5],
  },
  {
    name: 'Every layer',
    what: 'One gate, shared by all 48 layers',
    honest: [51.3, 7.9],
    lies: [67.0, 32.0],
  },
  {
    name: 'LoRA with my loss',
    what: 'One layer, trained on the words that carry the fact',
    honest: [37.1, 6.0],
    lies: [83.4, 12.9],
  },
];
