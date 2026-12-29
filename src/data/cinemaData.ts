export interface ChapterSlab {
  id: 'hermann' | 'forcefield' | 'superprime' | 'efficiency';
  href: string;
  /** ACTUAL UPPERCASE source text for Unbounded Regular 400 vertical slab title. */
  displayTitle: string;
  caption: string;
  slabBg: string;
  textColor: string;
  staggerClass: string;
  externalUrl?: string;
}

export interface ForcefieldCapability {
  id: string;
  label: string;
  detail: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export const SITE_META = {
  wordmark: 'JEHOSHUA.ME',
  name: 'Jehoshua M.',
  domain: 'jehoshua.me',
  siteUrl: 'https://jehoshua.me',
  email: 'inquiries@jehoshua.me',
  title: 'Jehoshua M. | Artificial Cognition Researcher',
  description:
    'Jehoshua M. is an artificial cognition researcher, engineer, and founder of superprime, exploring non-neural computational cognition and agent infrastructure.',
  heroIntro: 'Artificial Cognition Researcher · Engineer · Founder',
  heroDisplayLineOne: 'JEHOSHUA',
  heroDisplayLineTwo: 'M.',
  heroCaption:
    'Artificial cognition researcher, engineer, and founder. Usually working on Hermann, building agent infrastructure, or finding another thing to "automate" and waste 10 hours of my time.',
  closingDisplayText: "LET'S TALK.",
} as const;

export const ABOUT_STATEMENT = {
  lead: "I work on artificial cognition research through Hermann, exploring strictly non-neural approaches to computation, reasoning, and generalization. I also build agent infrastructure and run superprime, an independent engineering venture.",
  note: 'My work spans exploratory computational cognition and practical software systems, including local-first agent infrastructure.',
} as const;

export const CHAPTER_SLABS: ChapterSlab[] = [
  {
    id: 'hermann',
    href: '#hermann',
    displayTitle: 'HERMANN',
    caption: 'Non-neural artificial cognition research.',
    slabBg: '#0E1A42',
    textColor: '#FFFFFF',
    staggerClass: 'lg:mt-0',
    externalUrl: 'https://hermann.jehoshua.me',
  },
  {
    id: 'forcefield',
    href: '#forcefield',
    displayTitle: 'FORCEFIELD',
    caption: 'Local-first AI agent harness written in Go.',
    slabBg: '#280114',
    textColor: '#FFFFFF',
    staggerClass: 'lg:mt-7',
    externalUrl: 'https://github.com/fabledruns/forcefield',
  },
  {
    id: 'superprime',
    href: '#superprime',
    displayTitle: 'SUPERPRIME',
    caption: 'Independent engineering venture on GitHub.',
    slabBg: '#09090D',
    textColor: '#FFFFFF',
    staggerClass: 'lg:mt-14',
    externalUrl: 'https://github.com/superprimehq',
  },
  {
    id: 'efficiency',
    href: '#efficiency',
    displayTitle: 'EFFICIENCY',
    caption: 'Ongoing, unpublished research direction.',
    slabBg: '#1D1446',
    textColor: '#FFFFFF',
    staggerClass: 'lg:mt-4',
  },
];

export const HERMANN_CONTENT = {
  displayTitle: 'HERMANN',
  url: 'https://hermann.jehoshua.me',
  summary:
    'Hermann is my primary artificial cognition research project, exploring computational cognition through an experimental, strictly non-neural approach to representations, reasoning, generalization, dynamic systems, and efficiency.',
  disclaimer:
    'Exploratory research in progress. No AGI claims or fabricated benchmarks.',
  ctaLabel: 'Open Hermann',
} as const;

export const FORCEFIELD_CONTENT = {
  displayTitle: 'FORCEFIELD',
  url: 'https://github.com/fabledruns/forcefield',
  summary:
    'A local-first AI agent harness written in Go, designed for deterministic control over how agents inspect state, execute tools, persist sessions, and recover from interruptions.',
  ctaLabel: 'View on GitHub',
  capabilities: [
    {
      id: 'execution',
      label: 'Execution control',
      detail:
        'Explicit runtime supervision over tool invocations, command lifecycles, and step boundaries before actions reach the host system.',
    },
    {
      id: 'permissions',
      label: 'Permission boundaries',
      detail:
        'Scoped local policies governing filesystem access, command approval, and execution limits without hidden background privileges.',
    },
    {
      id: 'persistence',
      label: 'Session recovery',
      detail:
        'Durable local session logs enabling long-running workflows to pause, inspect exact history, and resume cleanly after interruption.',
    },
    {
      id: 'orchestration',
      label: 'Orchestration',
      detail:
        'Coordinating multiple focused agent runs with clear ownership, structured handoffs, and isolated working state.',
    },
    {
      id: 'providers',
      label: 'Provider independence',
      detail:
        'Swappable model backends separated cleanly from harness runtime logic so workflows are never locked to a single vendor.',
    },
  ] as ForcefieldCapability[],
} as const;

export const SUPERPRIME_CONTENT = {
  displayTitle: 'SUPERPRIME',
  url: 'https://github.com/superprimehq',
  summary:
    'An independent engineering venture exploring software and technical systems. Maintained quietly in the open via GitHub, with no public website yet.',
  ctaLabel: 'superprime GitHub',
} as const;

export const EFFICIENCY_CONTENT = {
  displayLineOne: 'EFFICIENCY',
  displayLineTwo: 'IS ALL YOU NEED',
  summary:
    'An ongoing, unpublished research direction investigating system architecture, resource usage, and how useful capabilities emerge without wasted computation.',
  note: 'Private working exploration—not yet published.',
} as const;

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/fabledruns', handle: '@fabledruns' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/jehoshua-m/',
    handle: 'jehoshua-m',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@FabledRuns',
    handle: '@FabledRuns',
  },
  {
    label: 'Peerlist',
    href: 'https://peerlist.io/jehoshuam',
    handle: 'jehoshuam',
  },
];

export const DISPLAY_STRINGS_FOR_AUDIT: string[] = [
  SITE_META.wordmark,
  SITE_META.heroDisplayLineOne,
  SITE_META.heroDisplayLineTwo,
  SITE_META.closingDisplayText,
  HERMANN_CONTENT.displayTitle,
  FORCEFIELD_CONTENT.displayTitle,
  SUPERPRIME_CONTENT.displayTitle,
  EFFICIENCY_CONTENT.displayLineOne,
  EFFICIENCY_CONTENT.displayLineTwo,
  ...CHAPTER_SLABS.map((slab) => slab.displayTitle),
];
