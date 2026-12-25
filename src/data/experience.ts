export interface Role {
  when: string;
  org: string;
  url: string;
  role: string;
  paragraphs: string[];
}

export const experience: Role[] = [
  {
    when: '2023 to now',
    org: 'Bloomberg',
    url: 'https://www.bloomberg.com/company/',
    role: 'Senior Software Engineer',
    paragraphs: [
      'I work on AI for trade surveillance. I train, fine-tune and deploy models that flag trader abuse, and I build the annotation pipelines, the deattribution of sensitive data and the evaluation datasets behind them.',
      'My first years here were on the C++ snapshot systems behind derivatives pricing, which trading and risk teams rely on to agree on the same numbers. I cut response time by 90% on a service that handles 2.6 million requests\u00a0a\u00a0day.',
    ],
  },
  {
    when: 'summer 2022',
    org: 'Google',
    url: 'https://www.google.com/photos/about/',
    role: 'Software Engineer Intern',
    paragraphs: [
      'I built image-editing features for the new collage editor in Google Photos, which has over a billion users, and wired a face-detection service into it. I also wrote the design docs and led the implementation reviews.',
    ],
  },
  {
    when: '2020 to 2022',
    org: 'TechSmith',
    url: 'https://www.techsmith.com/camtasia/',
    role: 'Software Engineer Intern',
    paragraphs: [
      'Several stints on Camtasia, the video editor, in C# and C++. I shipped more than 25 features, among them an accessibility mode for people who can’t easily use a mouse, and worked on video processing tools with more than 70 million users.',
    ],
  },
  {
    when: 'summer 2021',
    org: 'Vectorworks',
    url: 'https://www.vectorworks.net',
    role: 'Software Engineer Intern',
    paragraphs: [
      'I wrote Python tools that process localization text and merge relational datasets.',
    ],
  },
  {
    when: '2019 to 2020',
    org: 'Fraunhofer USA',
    url: 'https://www.fraunhofer.org',
    role: 'Software Engineering Intern',
    paragraphs: [
      'I programmed and tested a Raspberry Pi that logged the temperature while the lab made diamonds.',
    ],
  },
  {
    when: '2023',
    org: 'University of Michigan',
    url: 'https://cse.engin.umich.edu',
    role: 'BSE, Computer Science',
    paragraphs: [
      'Magna cum laude, with courses in advanced operating systems, computer vision, networks and quantum computing.',
      'For classes I ran Grover’s algorithm on IBM’s quantum computers to solve satisfiability problems, built a search engine for six million Wikipedia pages and wrote a thread library, a virtual memory pager and a network file system in C++.',
    ],
  },
];
