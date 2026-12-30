/**
 * Every folder in src/photos/ is a roll, and every image in it is a frame.
 * Rolls listed here come first, in this order. A folder that is not listed still
 * appears: a full roll is titled after the folder, and the prints of a short one
 * after their own files.
 */
export const rolls: { folder: string; place: string; when?: string }[] = [
  { folder: 'mount-rainier-2025', place: 'Mount Rainier', when: 'summer 2025' },
  { folder: 'torrey-pines', place: 'Torrey Pines' },
  { folder: 'torrey-pines-black-and-white', place: 'Torrey Pines' },
  { folder: 'usc', place: 'USC' },
];

/** Alt text by file name. Without an entry, the file name itself is used. */
export const alts: Record<string, string> = {
  '01-rocky-ridge':
    'A rocky ridge in evening sun with firs below it. The photographer’s shadow is on the ground.',
  '02-green-valley':
    'A green valley floor with small streams running through it, and a wooded peak behind.',
  '03-meadow-under-cloud':
    'A wide green meadow below a dark ridge with patches of snow, under low, bright cloud.',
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
  '01-lifeguard-tower':
    'A white lifeguard tower marked 2 on a pebble beach, with pale rocks in front of it and blue sea behind.',
  '01-steps-to-the-beach':
    'In black and white, wooden steps going down between rocks to a pebble beach, where a lifeguard tower stands on one thick post.',
  '01-palms-and-dome':
    'In black and white, two tall palms above a street with parked cars, and a white dome between their trunks.',
  '01-white-barn':
    'A white barn with peeling paint in low sun, with a board fence, dry grass and patches of snow around it.',
  '01-orange-zinnia': 'An orange zinnia, sharp in front of blurred green leaves.',
  '02-yellow-and-red-zinnia':
    'A zinnia with yellow petals that turn red toward the middle, and two more out of focus behind it.',
};
