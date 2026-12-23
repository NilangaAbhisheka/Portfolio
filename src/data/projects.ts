import projectsData from '../../public/data/projects.json';
import type { Project, ProjectCategory } from '@/types';

export const projects: Project[] = projectsData as Project[];

export const featuredProjects = projects.filter((p) => p.featured);

export const categoryColors: Record<ProjectCategory, string> = {
  'AI/ML': 'bg-[#8b5cf6]/15 text-[#6d28d9] dark:text-[#a78bfa] border-[#8b5cf6]/30',
  'Full Stack': 'bg-[#14b8a6]/15 text-[#115e59] dark:text-[#2dd4bf] border-[#14b8a6]/30',
  Backend: 'bg-[#3b82f6]/15 text-[#1d4ed8] dark:text-[#60a5fa] border-[#3b82f6]/30',
  Frontend: 'bg-[#06b6d4]/15 text-[#155e75] dark:text-[#22d3ee] border-[#06b6d4]/30',
  Mobile: 'bg-[#10b981]/15 text-[#065f46] dark:text-[#34d399] border-[#10b981]/30',
  Enterprise: 'bg-[#f59e0b]/15 text-[#92400e] dark:text-[#fbbf24] border-[#f59e0b]/30',
  SaaS: 'bg-[#f43f5e]/15 text-[#be123c] dark:text-[#fb7185] border-[#f43f5e]/30',
  Academic: 'bg-[#a1a1aa]/15 text-[#3f3f46] dark:text-[#d4d4d8] border-[#a1a1aa]/30',
};

export const DEFAULT_CATEGORY_COLOR =
  'bg-white/5 text-[#334155] dark:text-[#a1a1aa] border-[#cbd5e1] dark:border-white/10';
