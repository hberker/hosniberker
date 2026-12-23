/**
 * The nine pieces that C-Note shipped with. The icons are redrawn from the printed
 * cards, except that the filters' cards had letters on them. `says` is the app's
 * own explanation of the piece, cut to a line or two.
 */
export type PieceId =
  | 'sine'
  | 'saw'
  | 'square'
  | 'low'
  | 'high'
  | 'distortion'
  | 'chorus'
  | 'echo'
  | 'reverb';

export interface Piece {
  id: PieceId;
  name: string;
  icon: string;
  says: string;
}

const singer = (x: number, y: number, r: number) => `
  <circle class="front" cx="${x}" cy="${y}" r="${r}"/>
  <path d="M${x} ${y + 0.42 * r}h.01" stroke-width="7.5"/>
  <path d="M${x - 7.2} ${y - 2.5}q2.6 3 5.2 0M${x + 2} ${y - 2.5}q2.6 3 5.2 0" stroke-width="2.6"/>`;

export const pieces: Piece[] = [
  {
    id: 'sine',
    name: 'Sine wave',
    icon: '<path d="M32 60C38.2 33.3 44.4 33.3 50.7 60S63.1 86.7 69.3 60 81.8 33.3 88 60"/>',
    says: '…a very pure, ‘clean’ tone similar to that of a tuning fork.',
  },
  {
    id: 'saw',
    name: 'Saw wave',
    icon: '<path d="M31 74 50.5 46V74L70 46V74L89.5 46"/>',
    says: '…a little bit harsher and ‘buzzier’ than a sine wave, like the sound of a video game or a synthesizer.',
  },
  {
    id: 'square',
    name: 'Square wave',
    icon: '<path d="M31 76V44H50.5V76H69.5V44H89V76"/>',
    says: 'It’s often used in electronic music and can sound kind of like a robot or a computer.',
  },
  {
    id: 'low',
    name: 'Low-pass filter',
    icon: '<path d="M30 48H54C72 48 72 73 90 77"/>',
    says: '…only allows the lower-pitched sounds to come through, making the music sound a little bit more ‘mellow’ or ‘calm.’',
  },
  {
    id: 'high',
    name: 'High-pass filter',
    icon: '<path d="M30 77C48 73 48 48 66 48H90"/>',
    says: 'A high pass filter allows high-pitched sounds to pass through while blocking out the lower-pitched sounds.',
  },
  {
    id: 'distortion',
    name: 'Distortion',
    icon: `<g transform="translate(62 59) rotate(45) scale(.92)">
      <path d="M-3.6 6V-27L-5.5-32C-7-37.5-3-42.5 3-43 8-43.5 10-40 8.5-37 7.2-34.5 3.6-33 3.6-27V6"/>
      <path class="front" d="M-3.6 6C-6 5-7-.5-10-4.5-13-8-18.5-5-17.5 1-16.8 5.5-14 8.5-14.5 13.5-15 19-20 21-20 28-20 36-11 40 0 40 11 40 20 36 20 28 20 21 15 19 14.5 13.5 14 9.5 17 7.5 16 3 15-1 9.5-1 7.5 2.5 6.5 4.5 5.5 5.5 3.6 6"/>
      <path d="M-6 18H6M-6 26.5H6"/>
    </g>`,
    says: '…making it louder and more intense, causing the sound to break up and become distorted, making it ‘rock’!',
  },
  {
    id: 'chorus',
    name: 'Chorus',
    icon: `${singer(41, 45, 14)}${singer(79, 45, 14)}${singer(60, 52, 15)}
      <path class="front" d="M60 96 35 87.5V66L60 74 85 66V87.5ZM60 74V96"/>`,
    says: '…as if there are more instruments or voices playing than there really are!',
  },
  {
    id: 'echo',
    name: 'Echo',
    icon: '<path d="M42 60h.01M53 47a18 18 0 0 1 0 26M64 37a32 32 0 0 1 0 46M75 27a46 46 0 0 1 0 66"/>',
    says: '…like shouting ‘hello!’ into a cave, and you hear the same sound repeated back to you a little bit later.',
  },
  {
    id: 'reverb',
    name: 'Reverb',
    icon: '<path d="M60 26 90 43V77L60 94 30 77V43ZM60 26V60M30 77 60 60 90 77M39.5 71.5V51L49 45.5V66M69.5 41.5 79.5 47V57.5L69.5 52Z"/>',
    says: '…a big, spacious sound that’s kind of like an echo, but not as distinct.',
  },
];
