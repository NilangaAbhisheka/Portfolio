import type { PersonalDetails, Project } from '@/types';

export type CommandGroup = 'Navigation' | 'Projects' | 'Quick Actions';

export type CommandAction =
  | { type: 'navigate'; href: string }
  | { type: 'project'; slug: string; href: string }
  | { type: 'external'; url: string };

export interface CommandItem {
  id: string;
  group: CommandGroup;
  label: string;
  description: string;
  meta?: string;
  keywords: string[];
  action: CommandAction;
}

export const COMMAND_GROUP_ORDER: CommandGroup[] = [
  'Navigation',
  'Projects',
  'Quick Actions',
];

export const PORTFOLIO_EVENTS = {
  prepareAnchor: 'portfolio:prepare-anchor',
  navigateAnchor: 'portfolio:navigate-anchor',
  openCommandPalette: 'portfolio:open-command-palette',
  openProject: 'portfolio:open-project',
} as const;

export function buildCommands(
  projects: Project[],
  personal: PersonalDetails,
): CommandItem[] {
  const navigationCommands: CommandItem[] = [
    {
      id: 'nav-home',
      group: 'Navigation',
      label: 'Overview / Home',
      description: 'Jump back to the top hero and system status summary',
      meta: '#hero',
      keywords: ['home', 'overview', 'top', 'hero', 'status', 'start'],
      action: { type: 'navigate', href: '#hero' },
    },
    {
      id: 'nav-skills',
      group: 'Navigation',
      label: 'Tech Stack',
      description: 'Explore the interactive skills galaxy and core stack',
      meta: '#skills',
      keywords: ['skills', 'tech', 'stack', 'galaxy', 'technologies', 'tools'],
      action: { type: 'navigate', href: '#skills' },
    },
    {
      id: 'nav-projects',
      group: 'Navigation',
      label: 'Projects',
      description: 'Browse, search, and filter all portfolio projects',
      meta: '#projects',
      keywords: ['projects', 'work', 'portfolio', 'apps', 'builds'],
      action: { type: 'navigate', href: '#projects' },
    },
    {
      id: 'nav-architecture',
      group: 'Navigation',
      label: 'Architecture',
      description: 'Inspect system diagrams and engineering rationale',
      meta: '#architecture',
      keywords: ['architecture', 'systems', 'diagrams', 'design', 'backend'],
      action: { type: 'navigate', href: '#architecture' },
    },
    {
      id: 'nav-timeline',
      group: 'Navigation',
      label: 'Timeline',
      description: 'Review career and academic milestones (2022–2026)',
      meta: '#timeline',
      keywords: ['timeline', 'career', 'experience', 'education', 'history'],
      action: { type: 'navigate', href: '#timeline' },
    },
    {
      id: 'nav-contact',
      group: 'Navigation',
      label: 'Contact',
      description: 'Reach out via email, GitHub, LinkedIn, or résumé',
      meta: '#contact',
      keywords: ['contact', 'email', 'hire', 'connect', 'social', 'footer'],
      action: { type: 'navigate', href: '#contact' },
    },
  ];

  const projectCommands: CommandItem[] = projects.map((project) => ({
    id: `project-${project.slug}`,
    group: 'Projects',
    label: project.title,
    description: project.tagline || project.description,
    meta: project.category.join(' · '),
    keywords: [
      project.slug,
      project.title,
      project.description,
      ...project.category,
      ...project.technologies,
      String(project.year),
    ],
    action: { type: 'project', slug: project.slug, href: '#projects' },
  }));

  const quickActions: CommandItem[] = [];

  if (personal.links.resume) {
    quickActions.push({
      id: 'action-resume',
      group: 'Quick Actions',
      label: 'Open Résumé',
      description: 'View or download the latest PDF résumé',
      meta: 'PDF',
      keywords: ['resume', 'cv', 'pdf', 'download', 'career'],
      action: { type: 'external', url: personal.links.resume },
    });
  }

  if (personal.links.github) {
    quickActions.push({
      id: 'action-github',
      group: 'Quick Actions',
      label: 'GitHub Profile',
      description: 'Open repositories and contributions on GitHub',
      meta: 'External',
      keywords: ['github', 'code', 'repos', 'git', 'open source'],
      action: { type: 'external', url: personal.links.github },
    });
  }

  if (personal.links.linkedin) {
    quickActions.push({
      id: 'action-linkedin',
      group: 'Quick Actions',
      label: 'LinkedIn Profile',
      description: 'Connect and view professional profile on LinkedIn',
      meta: 'External',
      keywords: ['linkedin', 'network', 'profile', 'connect', 'social'],
      action: { type: 'external', url: personal.links.linkedin },
    });
  }

  return [...navigationCommands, ...projectCommands, ...quickActions];
}

export function filterCommands(
  commands: CommandItem[],
  query: string,
): CommandItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return commands;

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return commands.filter((cmd) => {
    const haystack = [
      cmd.label,
      cmd.description,
      cmd.group,
      cmd.meta ?? '',
      ...cmd.keywords,
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

export function groupCommands(
  commands: CommandItem[],
): Array<{ group: CommandGroup; items: CommandItem[] }> {
  return COMMAND_GROUP_ORDER.map((group) => ({
    group,
    items: commands.filter((cmd) => cmd.group === group),
  })).filter((entry) => entry.items.length > 0);
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return true;
  }
  return target.isContentEditable || target.closest('[contenteditable="true"]') !== null;
}
