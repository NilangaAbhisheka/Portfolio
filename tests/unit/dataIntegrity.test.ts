import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { categoryColors, DEFAULT_CATEGORY_COLOR, projects } from '@/data/projects';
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

  it('ensures every category badge meets WCAG AA contrast (>= 4.5:1) in light mode and retains dark-mode text color', () => {
    const hexToRgb = (hex: string): [number, number, number] => {
      const clean = hex.replace('#', '');
      return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16)) as [number, number, number];
    };
    const luminance = ([r, g, b]: [number, number, number]) => {
      const [lr, lg, lb] = [r, g, b].map((c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
    };
    const contrastRatio = (fg: [number, number, number], bg: [number, number, number]) => {
      const l1 = luminance(fg);
      const l2 = luminance(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const compositeOverWhite = (fg: [number, number, number], alpha: number): [number, number, number] =>
      fg.map((c) => Math.round(c * alpha + 255 * (1 - alpha))) as [number, number, number];

    const white: [number, number, number] = [255, 255, 255];

    for (const [category, className] of Object.entries(categoryColors)) {
      const lightTextMatch = className.match(/(?:^|\s)text-\[#([0-9a-fA-F]{6})\]/);
      const darkTextMatch = className.match(/\bdark:text-\[#([0-9a-fA-F]{6})\]/);
      const bgMatch = className.match(/(?:^|\s)bg-\[#([0-9a-fA-F]{6})\]\/(\d+)/);

      expect(lightTextMatch, `${category} missing light text color`).toBeTruthy();
      expect(darkTextMatch, `${category} missing dark:text color`).toBeTruthy();
      expect(bgMatch, `${category} missing translucent bg tint`).toBeTruthy();

      const bg = compositeOverWhite(hexToRgb(bgMatch![1]), Number(bgMatch![2]) / 100);
      const ratio = contrastRatio(hexToRgb(lightTextMatch![1]), bg);
      expect(ratio, `${category} light-mode contrast ${ratio.toFixed(2)}:1 < 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }

    const defaultLightText = DEFAULT_CATEGORY_COLOR.match(/(?:^|\s)text-\[#([0-9a-fA-F]{6})\]/);
    const defaultDarkText = DEFAULT_CATEGORY_COLOR.match(/\bdark:text-\[#([0-9a-fA-F]{6})\]/);
    expect(defaultLightText).toBeTruthy();
    expect(defaultDarkText).toBeTruthy();
    expect(contrastRatio(hexToRgb(defaultLightText![1]), white)).toBeGreaterThanOrEqual(4.5);
  });
});
