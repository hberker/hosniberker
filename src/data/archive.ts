export interface ArchiveItem {
  year: string;
  name: string;
  href: string;
  summary: string;
}

export const archive: ArchiveItem[] = [
  {
    year: '2020',
    name: 'SDL_raytracer',
    href: 'https://github.com/hberker/SDL_raytracer',
    summary: 'A raytracer that renders in real time with SDL2.',
  },
  {
    year: '2020',
    name: 'sdl-platformer',
    href: 'https://github.com/hberker/sdl-platformer',
    summary: 'A platformer game in C++ with SDL.',
  },
  {
    year: '2019',
    name: 'RayTracer',
    href: 'https://github.com/hberker/RayTracer',
    summary: 'A raytracer in C++, written from scratch.',
  },
  {
    year: '2019',
    name: 'lossy-image-compression',
    href: 'https://github.com/hberker/lossy-image-compression',
    summary:
      'Shrinks a PNG to a quarter of its resolution, inspired by a gif of a photo fed through a pasta shredder.',
  },
  {
    year: '2019',
    name: 'TerminalAIBot',
    href: 'https://github.com/hberker/TerminalAIBot',
    summary:
      'A bot for the Terminal coding challenge; its Ender version reached 46th place globally.',
  },
  {
    year: '2019',
    name: 'Small-Snake',
    href: 'https://github.com/hberker/Small-Snake',
    summary: 'Snake in as few lines of C++ as I could manage.',
  },
  {
    year: '2018',
    name: 'Halite-3-Bot',
    href: 'https://github.com/hberker/Halite-3-Bot',
    summary: 'A bot for Halite III, an online contest where bots compete to collect resources.',
  },
  {
    year: '2018',
    name: 'Conways-Game-Of-Life',
    href: 'https://github.com/hberker/Conways-Game-Of-Life',
    summary: 'Conway’s Game of Life in Java with a JFrame display.',
  },
  {
    year: '2017',
    name: 'Topdown-Shooter',
    href: 'https://github.com/hberker/Topdown-Shooter',
    summary: 'A top-down shooter in Python 2.7 with pygame.',
  },
];
