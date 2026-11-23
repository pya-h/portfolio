import { useMemo, useState } from 'preact/hooks';
import type { SkillRecord, Project, Experience } from '../../utils/schema';
import { withBase } from '../../utils/paths';
import { buildSkillEvidenceMaps } from '../../utils/resolve-content';

interface Props {
  skills: SkillRecord[];
  projects: Project[];
  experiences: Experience[];
}

const DOMAINS: { id: string; label: string }[] = [
  { id: 'all', label: 'All Domains' },
  { id: 'blockchain', label: 'Blockchain' },
  { id: 'backend', label: 'Backend' },
  { id: 'systems', label: 'Systems' },
  { id: 'data-infra', label: 'Data & Infra' },
  { id: 'math-ml', label: 'AMM Math' },
  { id: 'frontend', label: 'Frontend & iOS' },
];

export default function SkillEvidenceMatrix({ skills, projects, experiences }: Props) {
  const evidenceMaps = useMemo(
    () => buildSkillEvidenceMaps(skills, projects, experiences),
    [skills, projects, experiences],
  );
  const [activeDomain, setActiveDomain] = useState<string>('all');
  const [activeExpId, setActiveExpId] = useState<string>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skills[0]?.id || '');

  const filteredSkills = skills.filter((s) => {
    const matchDomain = activeDomain === 'all' || s.domain === activeDomain;
    const matchExp = activeExpId === 'all' || s.experienceIds.includes(activeExpId);
    return matchDomain && matchExp;
  });

  const selectedSkill =
    filteredSkills.find((s) => s.id === selectedSkillId) || filteredSkills[0];
  const verifyingProjects = selectedSkill ? evidenceMaps.projectsBySkill.get(selectedSkill.id) ?? [] : [];
  const verifyingExperiences = selectedSkill ? evidenceMaps.experiencesBySkill.get(selectedSkill.id) ?? [] : [];

  const getEvidenceBadge = (level: SkillRecord['evidenceLevel']) => {
    switch (level) {
      case 'production':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-systems-dim) text-(--accent-systems) border border-(--accent-systems)/20">
            Production
          </span>
        );
      case 'substantial-build':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-signal-dim) text-(--accent-signal) border border-(--accent-signal)/20">
            Substantial
          </span>
        );
      case 'working-knowledge':
        return (
          <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-(--accent-status-dim) text-(--accent-status) border border-(--accent-status)/20">
            Working
          </span>
        );
    }
  };

  const searchTermForCatalog = selectedSkill
    ? selectedSkill.name.split('(')[0].split('&')[0].trim().split(' ')[0]
    : '';

  return (
    <div class="bento-card rounded-2xl p-5 sm:p-6">
      {/* Header & Dual Filter Bar (Domain + Role Provenance) */}
      <div class="flex flex-col gap-4 pb-5 mb-6 border-b border-(--border-subtle)">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div class="text-[11px] font-mono uppercase tracking-wider text-(--accent-systems) font-semibold mb-1">
              Interactive Proof Graph
            </div>
            <h3 class="text-xl sm:text-2xl font-bold text-(--ink-primary) tracking-tight">
              Skills Mapped to Production Evidence
            </h3>
            <p class="text-xs text-(--ink-secondary) mt-1">
              Filter by domain or experience area, then select a capability to inspect related public codebases.
            </p>
          </div>

          {/* Experience Area Filter Pills */}
          <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by Experience">
            <span class="text-[10px] font-mono uppercase text-(--ink-secondary) mr-1">Area:</span>
            <button
              type="button"
              onClick={() => setActiveExpId('all')}
              class={`px-2 py-1 text-[11px] font-mono rounded-lg cursor-pointer transition-colors ${
                activeExpId === 'all'
                  ? 'bg-(--ink-primary) text-(--bg-canvas) font-bold'
                  : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary)'
              }`}
            >
              All
            </button>
            {experiences.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => setActiveExpId(exp.id)}
                class={`px-2 py-1 text-[11px] font-mono rounded-lg cursor-pointer transition-colors ${
                  activeExpId === exp.id
                    ? 'bg-(--accent-systems) text-(--bg-canvas) font-bold'
                    : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary)'
                }`}
              >
              {exp.role}
              </button>
            ))}
          </div>
        </div>

        {/* Domain Filter Chips */}
        <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Skill Domains">
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={activeDomain === d.id}
              onClick={() => setActiveDomain(d.id)}
              class={`px-2.5 py-1 text-xs font-mono rounded-lg cursor-pointer transition-colors ${
                activeDomain === d.id
                  ? 'bg-(--accent-signal-solid) text-white font-semibold shadow-xs'
                  : 'bg-(--bg-surface-muted) text-(--ink-secondary) hover:text-(--ink-primary) hover:bg-(--border-subtle)'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split Interactive Workbench: Skills List (7 cols) + Live Proof Drawer (5 cols) */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredSkills.map((skill) => {
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkillId(skill.id)}
                class={`p-3 rounded-xl text-left transition-all border cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-(--accent-signal-dim) border-(--accent-signal) shadow-sm ring-1 ring-(--accent-signal)/30'
                    : 'bg-(--bg-canvas) border-(--border-subtle) hover:border-(--border-strong)'
                }`}
              >
                <div class="min-w-0">
                  <div class="text-xs font-bold text-(--ink-primary) truncate">
                    {skill.name}
                  </div>
                  <div class="text-[10px] font-mono text-(--ink-secondary) mt-0.5 tabular">
                    {skill.projectIds.length} proving systems
                  </div>
                </div>
                <div class="shrink-0">{getEvidenceBadge(skill.evidenceLevel)}</div>
              </button>
            );
          })}
          {filteredSkills.length === 0 && (
            <div class="sm:col-span-2 p-6 text-center text-xs font-mono text-(--ink-secondary) rounded-xl border border-(--border-subtle) bg-(--bg-canvas)">
              No skills match this domain + role combination.
            </div>
          )}
        </div>

        {/* Sticky Live Evidence Inspector Panel */}
        {selectedSkill && (
          <div
            key={selectedSkill.id}
            class="lg:col-span-5 rounded-xl bg-(--bg-canvas) border border-(--accent-signal)/50 p-4 sm:p-5 lg:sticky lg:top-20 space-y-4 animate-panel-enter shadow-lg"
          >
            <div class="flex items-start justify-between gap-2 pb-3 border-b border-(--border-subtle)">
              <div>
                <div class="text-[10px] font-mono uppercase tracking-wider text-(--accent-signal) font-bold">
                  Active Evidence Trace
                </div>
                <h4 class="text-base font-extrabold text-(--ink-primary) mt-0.5">
                  {selectedSkill.name}
                </h4>
              </div>
              {getEvidenceBadge(selectedSkill.evidenceLevel)}
            </div>

            {/* Experience Context */}
            <div>
              <div class="text-[10px] font-mono text-(--ink-secondary) uppercase tracking-wider mb-1.5">
                Applied in Roles:
              </div>
              <div class="flex flex-wrap gap-1.5">
                {verifyingExperiences.length > 0 ? (
                  verifyingExperiences.map((e) => (
                    <a
                      key={e.id}
                      href={withBase('/about/')}
                      class="px-2.5 py-1 rounded-lg bg-(--bg-surface) border border-(--border-subtle) hover:border-(--accent-systems) text-[11px] font-mono text-(--ink-primary) transition-colors"
                    >
                    {e.role}
                    </a>
                  ))
                ) : (
                  <span class="text-[11px] text-(--ink-secondary) italic">
                    Role and project attribution pending owner review.
                  </span>
                )}
              </div>
            </div>

            {/* Verifying Projects */}
            <div>
              <div class="text-[10px] font-mono text-(--ink-secondary) uppercase tracking-wider mb-2">
                Verifying Systems &amp; Source ({verifyingProjects.length}):
              </div>
              <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
                {verifyingProjects.map((p) => (
                  <div
                    key={p.id}
                    class="p-2.5 rounded-lg bg-(--bg-surface) border border-(--border-subtle) flex items-center justify-between gap-2 hover:border-(--border-strong) transition-colors"
                  >
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-(--ink-primary) truncate">{p.title}</div>
                      <div class="text-[11px] text-(--ink-secondary) truncate">{p.tagline}</div>
                    </div>
                    {p.caseStudySlug ? (
                      <a
                        href={withBase(`/projects/${p.caseStudySlug}/`)}
                        class="text-[11px] font-mono text-(--accent-signal) font-semibold hover:underline shrink-0"
                      >
                        Case Study &rarr;
                      </a>
                    ) : p.primaryRepository ? (
                      <a
                        href={p.primaryRepository.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-[11px] font-mono text-(--ink-secondary) hover:text-(--ink-primary) shrink-0"
                      >
                        Repo ↗
                      </a>
                    ) : (
                      <span class="text-[10px] font-mono text-(--accent-status) shrink-0">NDA</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Deep link into Catalog */}
            <div class="pt-2 border-t border-(--border-subtle)">
              <a
                href={withBase(`/projects/?q=${encodeURIComponent(searchTermForCatalog)}`)}
                class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-(--bg-surface-muted) hover:bg-(--accent-signal-dim) text-(--ink-primary) hover:text-(--accent-signal) border border-(--border-subtle) transition-colors"
              >
                <span>Filter Catalog by "{searchTermForCatalog}"</span>
                <span>&rarr;</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
