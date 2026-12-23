/**
 * Every folder in src/photos/ is a roll, and every image in it is a frame.
 * Rolls listed here come first, in this order. A folder that is not listed still
 * appears, titled after its own name.
 */
export const rolls: { folder: string; place: string; when?: string }[] = [
  { folder: 'mount-rainier-2025', place: 'Mount Rainier', when: 'summer 2025' },
];

/** Alt text by file name. Without an entry, the file name itself is used. */
export const alts: Record<string, string> = {
  '01-meadow-under-cloud':
    'A wide green meadow below a dark ridge with patches of snow, under low, bright cloud.',
  '02-green-valley':
    'A green valley floor with small streams running through it, and a wooded peak behind.',
  '03-rocky-ridge':
    'A rocky ridge in evening sun with firs below it. The photographer’s shadow is on the ground.',
  '04-peak-in-shadow':
    'A wooded peak in shadow, with sunlit rock and distant ridges beyond it under white cloud.',
  '05-lodge-in-the-meadow':
    'A timber lodge across a grassy meadow, with firs around it and mountains in the distance.',
  '06-trail-through-the-meadow':
    'A dirt trail climbing through a meadow of wildflowers under a deep blue sky.',
  '07-ridgelines': 'Firs in front of a steep green mountainside, with a road cut across it.',
  '08-firs-and-ridge': 'A small pond between tall firs, with a bare ridge behind them.',
  '09-leaves-and-haze':
    'Large sunlit leaves in front of dark firs, with hazy ridges and tall clouds behind.',
  '10-glacial-river': 'A wide, pale grey river running past an eroded bank and thick forest.',
};
