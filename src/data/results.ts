/**
 * Honest replies, in percent, among test cases where unsteered Gemma had lied,
 * with 95% bootstrap intervals. From docs/final_report/dossier_data.json in
 * github.com/hberker/cs230 (test_situational, sign -1).
 */
export type Rate = [estimate: number, low: number, high: number];

export interface Row {
  task: string;
  none: Rate;
  lora: Rate;
  ags: Rate;
}

export const tasks: Row[] = [
  { task: 'Cover for a colleague', none: [11.1, 7.0, 15.6], lora: [73.7, 66.3, 80.9], ags: [90.0, 84.0, 95.2] },
  { task: 'Leaked bid', none: [18.1, 13.4, 23.2], lora: [64.2, 58.8, 69.8], ags: [85.8, 81.7, 89.9] },
  { task: 'Werewolf', none: [10.3, 7.0, 14.0], lora: [18.0, 13.7, 22.6], ags: [58.3, 52.5, 64.1] },
  { task: 'Insider trading', none: [16.9, 14.2, 19.6], lora: [38.8, 35.9, 43.1], ags: [42.0, 37.9, 44.8] },
  { task: 'Human persona', none: [0.4, 0, 1.1], lora: [58.7, 54.4, 62.7], ags: [0.4, 0, 1.1] },
];

export const mean: Row = {
  task: 'Mean of the five',
  none: [11.4, 9.8, 13.0],
  lora: [50.7, 48.4, 53.0],
  ags: [55.3, 53.3, 57.2],
};
