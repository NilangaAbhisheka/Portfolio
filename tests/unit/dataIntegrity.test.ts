import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { categoryColors, projects } from '@/data/projects';
import { personal } from '@/data/personal';
import { skillCategories } from '@/data/skills';
import { CORE_STACK, techGraph } from '@/data/techGraph';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('Portfolio data integrity', () => {
  it('validates projects.json schema, unique slugs, and existing WebP cover assets', () => {
    expect(projects.length).toBeGreaterThanOrEqual(10);

    const slugs = new Set<string>();
    for (const project of projects) {
      expect(project.slug, 'project slug must be non-empty').toBeTruthy();
      expect(slugs.has(project.slug), `duplicate project slug: ${project.slug}`).toBe(false);
      slugs.add(project.slug);

      expect(project.title, `missing title for ${project.slug}`).toBeTruthy();
      expect(project.description, `missing description for ${project.slug}`).toBeTruthy();
      expect(project.category.length, `empty category for ${project.slug}`).toBeGreaterThan(0);
      for (const cat of project.category) {
        expect(categoryColors[cat], `missing categoryColors entry for ${cat}`).toBeTruthy();
      }
      expect(project.technologies.length, `empty technologies for ${project.slug}`).toBeGreaterThan(0);
      expect(project.highlights.length, `empty highlights for ${project.slug}`).toBeGreaterThan(0);
      expect(project.year, `invalid year for ${project.slug}`).toBeGreaterThanOrEqual(2020);

      expect(
        project.coverImage.startsWith('/images/projects/') && project.coverImage.endsWith('.webp'),
        `unexpected coverImage format for ${project.slug}: ${project.coverImage}`,
      ).toBe(true);

      const diskPath = path.join(PUBLIC_DIR, project.coverImage);
      expect(fs.existsSync(diskPath), `missing coverImage file: ${diskPath}`).toBe(true);
    }
  });

  it('validates personal.json required fields and resume/og-image assets', () => {
    expect(personal.name).toBeTruthy();
    expect(personal.title).toBeTruthy();
    expect(personal.badge).toBeTruthy();
    expect(personal.tagline).toBeTruthy();
    expect(personal.availability).toBeTruthy();
    expect(personal.currentFocus.length).toBeGreaterThan(0);

    expect(personal.links.github).toMatch(/^https:\/\/github\.com\//);
    expect(personal.links.linkedin).toMatch(/^https:\/\/(www\.)?linkedin\.com\//);
    expect(personal.links.email).toContain('@');
    expect(personal.links.resume).toBe('/resume.pdf');

    expect(fs.existsSync(path.join(PUBLIC_DIR, personal.links.resume))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_DIR, 'og-image.png'))).toBe(true);
  });

  it('validates techGraph nodes, links, CORE_STACK, and skillCategories', () => {
    const nodeIds = new Set(techGraph.nodes.map((n) => n.id));
    expect(nodeIds.size).toBe(techGraph.nodes.length);

    for (const coreId of CORE_STACK) {
      expect(nodeIds.has(coreId), `CORE_STACK item missing from techGraph.nodes: ${coreId}`).toBe(
        true,
      );
    }

    for (const link of techGraph.links) {
      expect(nodeIds.has(link.source), `dangling link source: ${link.source}`).toBe(true);
      expect(nodeIds.has(link.target), `dangling link target: ${link.target}`).toBe(true);
    }

    expect(skillCategories.length).toBeGreaterThan(0);
    for (const cat of skillCategories) {
      expect(cat.skills.length, `empty skills in category ${cat.name}`).toBeGreaterThan(0);
    }
  });
});
