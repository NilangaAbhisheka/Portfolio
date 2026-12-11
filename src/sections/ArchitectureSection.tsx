'use client';

import { useState, type CSSProperties } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { projects } from '@/data/projects';
import { useRevealOnScroll } from '@/hooks/useRevealOnScroll';
import type { Project } from '@/types';

const architectureProjects = projects.filter((p) => p.architecture);

const INITIAL_VISIBLE = 2;
const VISIBLE_INCREMENT = 2;

function ArchitectureCard({ project, index }: { project: Project; index: number }) {
  return (
    <div
      data-reveal=""
      style={{ '--reveal-delay': `${(index % 2) * 0.08}s` } as CSSProperties}
      className="bg-[#111111] border border-[#262626] rounded-xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#262626] bg-[#0d0d0d]">
        <div>
          <h3 className="text-sm font-semibold text-white">{project.title}</h3>
          <p className="text-xs text-[#a1a1aa] mt-0.5 font-mono">{project.year}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 justify-end">
          {project.category.map((cat) => (
            <span
              key={cat}
              className="text-[10px] font-mono text-[#a1a1aa] bg-[#262626] px-2 py-0.5 rounded"
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
        <div className="p-5 md:border-r border-[#262626]">
          <p className="text-[10px] font-mono text-[#3b82f6] uppercase tracking-widest mb-3">
            System Diagram
          </p>
          <pre className="font-mono text-xs leading-relaxed text-[#a1a1aa] whitespace-pre overflow-x-auto">
            {project.architecture}
          </pre>
        </div>

        <div className="p-5">
          <p className="text-[10px] font-mono text-[#3b82f6] uppercase tracking-widest mb-3">
            Design Rationale
          </p>
          <p className="text-sm text-[#a1a1aa] leading-relaxed mb-4">
            {project.description}
          </p>

          {project.highlights.slice(0, 3).map((h) => (
            <div key={h} className="flex items-start gap-2 mb-2">
              <span className="text-[#06b6d4] text-xs mt-0.5 shrink-0">▶</span>
              <span className="text-xs text-[#a1a1aa]">{h}</span>
            </div>
          ))}

          <div className="flex flex-wrap gap-1.5 mt-4">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="font-mono text-[10px] text-[#a1a1aa] bg-[#0d0d0d] border border-[#262626] px-2 py-0.5 rounded"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ArchitectureSection() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const sectionRef = useRevealOnScroll<HTMLElement>(visibleCount);

  const visibleProjects = architectureProjects.slice(0, visibleCount);
  const canShowMore = visibleCount < architectureProjects.length;
  const canShowFewer = visibleCount > INITIAL_VISIBLE;

  return (
    <section ref={sectionRef} id="architecture" className="py-24 relative">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#262626] to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="" className="mb-14">
          <p className="text-[10px] font-mono text-[#3b82f6] uppercase tracking-widest mb-3">
            04 / Architecture Showcase
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            How Systems Are Designed
          </h2>
          <p className="mt-3 text-[#a1a1aa] max-w-lg">
            Architecture diagrams for every project — with the reasoning behind each design decision.
          </p>
        </div>

        <div className="space-y-8">
          {visibleProjects.map((project, i) => (
            <ArchitectureCard key={project.slug} project={project} index={i} />
          ))}
        </div>

        {(canShowMore || canShowFewer) && (
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {canShowMore && (
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((c) =>
                    Math.min(c + VISIBLE_INCREMENT, architectureProjects.length),
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#262626] bg-[#111111] px-5 py-2.5 text-sm font-medium text-[#a1a1aa] transition-all hover:border-[#3b82f6]/40 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" />
                Show more
              </button>
            )}
            {canShowFewer && (
              <button
                type="button"
                onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#262626] bg-[#111111] px-5 py-2.5 text-sm font-medium text-[#a1a1aa] transition-all hover:border-[#3b82f6]/40 hover:text-white"
              >
                <ChevronUp className="h-4 w-4" />
                Show fewer
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
