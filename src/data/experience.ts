export interface Role {
  when: string;
  org: string;
  url: string;
  role: string;
  paragraphs: string[];
  stack?: string[];
}

export const experience: Role[] = [
  {
    when: '2023 to now',
    org: 'Bloomberg',
    url: 'https://www.bloomberg.com/company/',
    role: 'Senior Software Engineer',
    paragraphs: [
      'I work on AI surveillance. I train, fine-tune and deploy models that flag trader abuse, and I build the annotation pipelines, deattribution and evaluation datasets behind them.',
      'My first years here were on the C++ snapshot systems behind derivatives pricing for trading and risk teams. There I cut response time by 90% on a service that handles 2.6M requests a day.',
    ],
    stack: ['Python', 'fine-tuning', 'evals', 'human-in-the-loop', 'C++'],
  },
  {
    when: 'summer 2022',
    org: 'Google',
    url: 'https://www.google.com/photos/about/',
    role: 'Software Engineer Intern',
    paragraphs: [
      'Built image-editing features for the new collage editor in Google Photos (over a billion users) and wired a face-detection ML service into its post-editing flow. Wrote the design docs and led the implementation reviews with engineers and PMs across Photos.',
    ],
  },
  {
    when: '2020 to 2022',
    org: 'TechSmith',
    url: 'https://www.techsmith.com/camtasia/',
    role: 'Software Engineer Intern',
    paragraphs: [
      'Several part-time and full-time stints on the Camtasia video editor for Windows. Shipped 25+ features, among them an accessibility mode that lets people with limited mouse use get around the app, and end-to-end video processing tools serving 70M+ users.',
    ],
    stack: ['C#', 'C++', 'XAML'],
  },
  {
    when: 'summer 2021',
    org: 'Vectorworks',
    url: 'https://www.vectorworks.net',
    role: 'Software Engineer Intern',
    paragraphs: [
      'Wrote Python tools that process localization text and merge relational datasets, working directly with a director on internal data workflows.',
    ],
    stack: ['Python'],
  },
  {
    when: '2019 to 2020',
    org: 'Fraunhofer USA',
    url: 'https://www.fraunhofer.org',
    role: 'Software Engineering Intern',
    paragraphs: [
      'Programmed and tested a Raspberry Pi monitor that logged temperature during diamond-creation experiments. It read analog sensors through an ADC.',
    ],
    stack: ['Python', 'Raspberry Pi'],
  },
  {
    when: '2023',
    org: 'University of Michigan',
    url: 'https://cse.engin.umich.edu',
    role: 'BSE, Computer Science',
    paragraphs: [
      'Magna cum laude. Coursework in advanced operating systems, computer vision, computer networks and quantum computing.',
    ],
  },
];
