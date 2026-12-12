import { describe, expect, it } from 'vitest';
import {
  CORE_HUB_ID,
  buildGalaxyGraph,
  categoryAnchorId,
  getGlowIntensity,
  getNeighborIds,
  getNodeRadius,
  getProjectsForTech,
  getRingProgress,
  isTechNode,
  levelToExperience,
} from '@/lib/galaxyUtils';
import {
  isSkillCardActive,
  skillCategoryToTechCategory,
  techCategoryToSkillName,
} from '@/lib/skillCategoryMap';
import type { SkillCategory, TechnologyNode } from '@/types';

describe('skillCategoryMap', () => {
  it('maps between SkillCategory names and TechCategory values', () => {
    expect(skillCategoryToTechCategory('Databases')).toBe('Database');
    expect(skillCategoryToTechCategory('AI / ML')).toBe('AI');
    expect(skillCategoryToTechCategory('Unknown')).toBeNull();

    expect(techCategoryToSkillName('Database')).toBe('Databases');
    expect(techCategoryToSkillName('AI')).toBe('AI / ML');
    expect(techCategoryToSkillName('Cloud')).toBe('Cloud');
  });

  it('determines whether a skill card is active for a selected category', () => {
    const aiSkill: SkillCategory = {
      name: 'AI / ML',
      skills: ['PyTorch'],
      level: 'Advanced',
      projects: [],
    };
    expect(isSkillCardActive(aiSkill, 'All')).toBe(false);
    expect(isSkillCardActive(aiSkill, 'AI')).toBe(true);
    expect(isSkillCardActive(aiSkill, 'Backend')).toBe(false);
  });
});

describe('galaxyUtils', () => {
  it('computes node radius, experience label, glow, and ring progress deterministically', () => {
    expect(getNodeRadius(95)).toBe(14);
    expect(getNodeRadius(95, true)).toBe(16);
    expect(getNodeRadius(80)).toBe(11);
    expect(getNodeRadius(65)).toBe(8);
    expect(getNodeRadius(40)).toBe(5);

    expect(levelToExperience(92)).toBe('Expert');
    expect(levelToExperience(78)).toBe('Advanced');
    expect(levelToExperience(60)).toBe('Intermediate');
    expect(levelToExperience(45)).toBe('Familiar');

    expect(getGlowIntensity(80)).toBe(0.8);
    expect(getGlowIntensity(120)).toBe(1);

    expect(getRingProgress(90)).toBe(1);
    expect(getRingProgress(75)).toBe(0.75);
    expect(getRingProgress(60)).toBe(0.5);
    expect(getRingProgress(50)).toBe(0.25);
  });

  it('collects direct neighbor IDs from both string and object link endpoints', () => {
    const neighbors = getNeighborIds('React', [
      { source: 'React', target: 'TypeScript' },
      { source: { id: 'Next.js' }, target: { id: 'React' } },
      { source: 'Docker', target: 'AWS' },
    ]);

    expect([...neighbors].sort()).toEqual(['Next.js', 'TypeScript']);
  });

  it('enriches project associations for known technologies without duplicates', () => {
    const reactProjects = getProjectsForTech('React', ['CravesDT']);
    expect(reactProjects).toContain('CravesDT');
    expect(new Set(reactProjects).size).toBe(reactProjects.length);
  });

  it('builds a deterministic galaxy graph with hub, category anchors, tech nodes, and links', () => {
    const sampleNodes: TechnologyNode[] = [
      {
        id: 'React',
        group: 'Frontend',
        level: 92,
        years: 3,
        projects: ['CravesDT'],
        description: 'UI library',
      },
      {
        id: 'Python',
        group: 'Backend',
        level: 90,
        years: 3,
        projects: ['SpendWise'],
        description: 'Backend language',
      },
    ];

    const graph = buildGalaxyGraph(sampleNodes);
    const hub = graph.nodes.find((n) => n.id === CORE_HUB_ID);
    const frontendAnchor = graph.nodes.find((n) => n.id === categoryAnchorId('Frontend'));
    const techNodes = graph.nodes.filter(isTechNode);

    expect(hub).toBeDefined();
    expect(hub?.nodeKind).toBe('hub');
    expect(frontendAnchor?.nodeKind).toBe('category');
    expect(techNodes).toHaveLength(2);
    expect(graph.links).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: CORE_HUB_ID,
          target: categoryAnchorId('Frontend'),
          kind: 'hub-category',
        }),
        expect.objectContaining({
          source: categoryAnchorId('Frontend'),
          target: 'React',
          kind: 'category-tech',
        }),
      ]),
    );
  });
});
