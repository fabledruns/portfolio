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
  title: 'Jehoshua M. — Founder of superprime & AI Systems',
  description:
    'Jehoshua M. is the independent founder and engineer behind superprime, building Hermann non-neural cognition and the Forcefield Go agent harness.',
  heroIntro: 'Independent founder & engineer',
  heroDisplayLineOne: 'JEHOSHUA',
  heroDisplayLineTwo: 'M.',
  heroCaption:
    'i build software, explore artificial cognition, and work on infrastructure for agents.',
  closingDisplayText: "LET'S TALK.",
} as const;

export const ABOUT_STATEMENT = {
  lead: 'I work independently on non-neural artificial cognition, local-first agent harnesses, and computational efficiency. Most of it is slow research. Some of it ships.',
  note: 'Built from first principles with no hype, no invented metrics, and a bias toward understanding how systems actually behave.',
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
    'An experimental, strictly non-neural artificial cognition research project examining computational representations, reasoning, generalization, dynamic systems, and computational efficiency.',
  disclaimer:
    'Exploratory research in progress—no AGI claims, no fabricated benchmarks.',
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
