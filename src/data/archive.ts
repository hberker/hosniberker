export interface ArchiveItem {
  year: string;
  name: string;
  href: string;
  summary: string;
}

export const archive: ArchiveItem[] = [
  {
    year: '2020',
    name: 'Real-time raytracer',
    href: 'https://github.com/hberker/SDL_raytracer',
    summary: 'Renders a scene in real time with SDL2.',
  },
  {
    year: '2020',
    name: 'SDL platformer',
    href: 'https://github.com/hberker/sdl-platformer',
    summary: 'A platform game in C++.',
  },
  {
    year: '2019',
    name: 'Raytracer',
    href: 'https://github.com/hberker/RayTracer',
    summary: 'Written from scratch in C++.',
  },
  {
    year: '2019',
    name: 'Lossy image compression',
    href: 'https://github.com/hberker/lossy-image-compression',
    summary:
      'Shrinks a PNG to a quarter of its resolution, inspired by a gif of a photo fed through a pasta shredder.',
  },
  {
    year: '2019',
    name: 'Terminal bot',
    href: 'https://github.com/hberker/TerminalAIBot',
    summary:
      'Played the Terminal coding challenge. Its Ender version reached 46th place globally.',
  },
  {
    year: '2019',
    name: 'Small snake',
    href: 'https://github.com/hberker/Small-Snake',
    summary: 'Snake in as few lines of C++ as I could manage.',
  },
  {
    year: '2018',
    name: 'Halite III bot',
    href: 'https://github.com/hberker/Halite-3-Bot',
    summary: 'Played Halite III, an online contest where bots compete to collect resources.',
  },
  {
    year: '2018',
    name: 'Game of Life',
    href: 'https://github.com/hberker/Conways-Game-Of-Life',
    summary: 'Conway’s Game of Life in Java with a JFrame display.',
  },
  {
    year: '2017',
    name: 'Top-down shooter',
    href: 'https://github.com/hberker/Topdown-Shooter',
    summary: 'Written in Python 2.7 with pygame.',
  },
];
