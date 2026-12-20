import { describe, expect, it } from 'vitest';
import { personal } from '@/data/personal';
import { projects } from '@/data/projects';
import {
  buildCommands,
  filterCommands,
  groupCommands,
  isEditableTarget,
} from '@/lib/commandPalette';

describe('commandPalette utilities', () => {
  it('builds navigation, project, and quick action commands from source data', () => {
    const commands = buildCommands(projects, personal);
    const groups = groupCommands(commands);

    expect(groups.map((g) => g.group)).toEqual([
      'Navigation',
      'Projects',
      'Quick Actions',
    ]);

    const navHrefs = commands
      .filter((c) => c.group === 'Navigation' && c.action.type === 'navigate')
      .map((c) => (c.action.type === 'navigate' ? c.action.href : ''));
    expect(navHrefs).toEqual([
      '#hero',
      '#skills',
      '#projects',
      '#architecture',
      '#timeline',
      '#contact',
    ]);

    const projectCommands = commands.filter((c) => c.group === 'Projects');
    expect(projectCommands).toHaveLength(projects.length);
    for (const p of projects) {
      expect(projectCommands.some((c) => c.label === p.title)).toBe(true);
    }

    const resumeCmd = commands.find((c) => c.id === 'action-resume');
    const githubCmd = commands.find((c) => c.id === 'action-github');
    const linkedinCmd = commands.find((c) => c.id === 'action-linkedin');
    expect(resumeCmd?.action).toEqual({ type: 'external', url: personal.links.resume });
    expect(githubCmd?.action).toEqual({ type: 'external', url: personal.links.github });
    expect(linkedinCmd?.action).toEqual({ type: 'external', url: personal.links.linkedin });
  });

  it('filters commands case-insensitively by label, category, and keywords', () => {
    const commands = buildCommands(projects, personal);
    const firstProject = projects[0];

    expect(filterCommands(commands, '').length).toBe(commands.length);
    expect(
      filterCommands(commands, firstProject.title.toLowerCase()).some(
        (c) => c.id === `project-${firstProject.slug}`,
      ),
    ).toBe(true);
    expect(
      filterCommands(commands, 'timeline').some((c) => c.id === 'nav-timeline'),
    ).toBe(true);
    expect(
      filterCommands(commands, 'resume').some((c) => c.id === 'action-resume'),
    ).toBe(true);
    expect(filterCommands(commands, 'nonexistent-xyz-999')).toEqual([]);
  });

  it('detects editable targets so shortcuts do not interrupt typing', () => {
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');
    const button = document.createElement('button');

    expect(isEditableTarget(input)).toBe(true);
    expect(isEditableTarget(textarea)).toBe(true);
    expect(isEditableTarget(select)).toBe(true);
    expect(isEditableTarget(editable)).toBe(true);
    expect(isEditableTarget(button)).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
