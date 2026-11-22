import { useState } from 'preact/hooks';
import type { SkillRecord, Project, Experience } from '../../utils/schema';

interface Props {
  skills: SkillRecord[];
  projects: Project[];
  experiences: Experience[];
}

const DOMAINS: { id: string; label: string }[] = [
  { id: 'all', label: 'All Domains' },
  { id: 'blockchain', label: 'Blockchain & Protocols' },
  { id: 'backend', label: 'Backend & APIs' },
  { id: 'systems', label: 'Systems & Compilers' },
  { id: 'data-infra', label: 'Data & Infra' },
  { id: 'math-ml', label: 'AMM Math & Quant' },
  { id: 'frontend', label: 'Frontend & Mobile' },
];

export default function SkillEvidenceMatrix({ skills, projects, experiences }: Props) {
  const [activeDomain, setActiveDomain] = useState<string>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const filteredSkills = skills.filter((s) => {
    if (activeDomain === 'all') return true;
    return s.domain === activeDomain;
  });

  const selectedSkill = skills.find((s) => s.id === selectedSkillId);
  const verifyingProjects = selectedSkill
    ? projects.filter((p) => selectedSkill.projectIds.includes(p.id))
    : [];
  const verifyingExperiences = selectedSkill
    ? experiences.filter((e) => selectedSkill.experienceIds.includes(e.id))
    : [];

  const getEvidenceBadge = (level: SkillRecord['evidenceLevel']) => {
    switch (level) {
      case 'production':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-systems-dim) text-(--accent-systems)">
            Production
          </span>
        );
      case 'substantial-build':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-signal-dim) text-(--accent-signal)">
            Substantial Build
          </span>
        );
      case 'working-knowledge':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-status-dim) text-(--accent-status)">
            Working Knowledge
          </span>
        );
    }
  };

  return (
    <div class="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-5 sm:p-6 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-(--border-subtle)">
        <div>
          <h3 class="text-base font-bold text-(--ink-primary) tracking-tight">
            Skill & Verifiable Evidence Graph
          </h3>
          <p class="text-xs text-(--ink-secondary) mt-0.5">
            Click any skill to inspect the exact repositories and production systems proving it.
          </p>
        </div>

        {/* Domain Filter Chips */}
        <div class="flex flex-wrap gap-1.5">
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveDomain(d.id)}
              class={`px-2 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
                activeDomain === d.id
                  ? 'bg-(--accent-signal) text-white font-semibold'
                  : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--border-subtle)'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {filteredSkills.map((skill) => {
          const isSelected = skill.id === selectedSkillId;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => setSelectedSkillId(isSelected ? null : skill.id)}
              class={`p-3 rounded-lg text-left transition-all border cursor-pointer flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-(--accent-signal-dim) border-(--accent-signal) shadow-xs'
                  : 'bg-(--bg-canvas) border-(--border-subtle) hover:border-(--border-strong)'
              }`}
            >
              <div>
                <div class="text-xs font-semibold text-(--ink-primary)">
                  {skill.name}
                </div>
                <div class="text-[10px] font-mono text-(--ink-secondary) mt-0.5">
                  {skill.projectIds.length} verifying projects
                </div>
              </div>
              <div>{getEvidenceBadge(skill.evidenceLevel)}</div>
            </button>
          );
        })}
      </div>

      {/* Expanded Evidence Inspector Drawer */}
      {selectedSkill && (
        <div class="mt-6 p-4 rounded-lg bg-(--bg-canvas) border border-(--accent-signal) animate-fade-in">
          <div class="flex items-center justify-between pb-2 mb-3 border-b border-(--border-subtle)">
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold uppercase text-(--accent-signal)">
                Evidence Proof for:
              </span>
              <strong class="text-sm font-bold text-(--ink-primary)">{selectedSkill.name}</strong>
              {getEvidenceBadge(selectedSkill.evidenceLevel)}
            </div>
            <button
              type="button"
              onClick={() => setSelectedSkillId(null)}
              class="text-xs font-mono text-(--ink-secondary) hover:text-(--ink-primary) cursor-pointer"
            >
              &times; Close
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span class="text-[11px] font-mono text-(--ink-secondary) uppercase tracking-wider block mb-2">
                Verifying Projects & Source Code:
              </span>
              <div class="space-y-1.5">
                {verifyingProjects.map((p) => (
                  <div
                    key={p.id}
                    class="p-2 rounded bg-(--bg-surface) border border-(--border-subtle) flex items-center justify-between gap-2"
                  >
                    <div>
                      <div class="font-semibold text-(--ink-primary)">{p.title}</div>
                      <div class="text-[11px] text-(--ink-secondary)">{p.tagline}</div>
                    </div>
                    {p.caseStudySlug ? (
                      <a
                        href={`/projects/${p.caseStudySlug}/`}
                        class="text-[11px] font-mono text-(--accent-signal) hover:underline whitespace-nowrap"
                      >
                        Case Study &rarr;
                      </a>
                    ) : p.primaryRepository ? (
                      <a
                        href={p.primaryRepository.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-[11px] font-mono text-(--ink-secondary) hover:underline whitespace-nowrap"
                      >
                        GitHub ↗
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span class="text-[11px] font-mono text-(--ink-secondary) uppercase tracking-wider block mb-2">
                Verified Experience Context:
              </span>
              <div class="space-y-1.5">
                {verifyingExperiences.length > 0 ? (
                  verifyingExperiences.map((e) => (
                    <div
                      key={e.id}
                      class="p-2 rounded bg-(--bg-surface) border border-(--border-subtle)"
                    >
                      <div class="font-semibold text-(--ink-primary)">
                        {e.role} &mdash; {e.company}
                      </div>
                      <div class="text-[11px] text-(--ink-secondary) font-mono">
                        {e.period} ({e.employmentType})
                      </div>
                    </div>
                  ))
                ) : (
                  <div class="text-[11px] text-(--ink-secondary) italic">
                    Demonstrated across independent and open-source system builds.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
