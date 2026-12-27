import bloomberg from '../marks/bloomberg.svg';
import fraunhofer from '../marks/fraunhofer.svg';
import google from '../marks/google.svg';
import michigan from '../marks/michigan.svg';
import stanford from '../marks/stanford.svg';
import techsmith from '../marks/techsmith.svg';
import vectorworks from '../marks/vectorworks.svg';

/** The marks of the places I worked and studied at, and how tall each is next to the others. A
    square and a wide letter look bigger than a ring or a narrow letter of the same height. */
export const marks = {
  bloomberg: { Svg: bloomberg, height: 1.02 },
  google: { Svg: google, height: 1 },
  techsmith: { Svg: techsmith, height: 0.92 },
  vectorworks: { Svg: vectorworks, height: 1.06 },
  fraunhofer: { Svg: fraunhofer, height: 0.92 },
  stanford: { Svg: stanford, height: 1.18 },
  michigan: { Svg: michigan, height: 0.8 },
};

export type Mark = keyof typeof marks;
