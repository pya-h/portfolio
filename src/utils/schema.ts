import { z } from 'zod';

export const MacroLaneSchema = z.enum(['protocols', 'backend', 'systems', 'ml']);
export type MacroLane = z.infer<typeof MacroLaneSchema>;

export const EcosystemSchema = z.enum(['web3', 'web2', 'systems-native']);
export type Ecosystem = z.infer<typeof EcosystemSchema>;

export const DevAreaSchema = z.enum([
  'blockchain-defi',
  'amm-quant-math',
  'backend-data',
  'systems-compilers',
  'fullstack-web',
  'bots-automation',
  'applied-ml-data',
  'devops-testing',
  'desktop-mobile-lowlevel',
]);
export type DevArea = z.infer<typeof DevAreaSchema>;

export const ProjectStageSchema = z.enum([
  'production',
  'company-team',
  'client-freelance',
  'hackathon',
  'open-source',
  'research-simulation',
  'prototype',
  'archived',
]);
export type ProjectStage = z.infer<typeof ProjectStageSchema>;

export const ScopeTierSchema = z.enum(['L4', 'L3', 'L2', 'L1']);
export type ScopeTier = z.infer<typeof ScopeTierSchema>;

export const ProjectVisibilitySchema = z.enum([
  'public',
  'approved-summary-only',
  'draft-private',
]);
export type ProjectVisibility = z.infer<typeof ProjectVisibilitySchema>;

export const SourceVisibilitySchema = z.enum([
  'public',
  'private-nda',
  'private-client',
  'in-repo',
]);
export type SourceVisibility = z.infer<typeof SourceVisibilitySchema>;

export const EvidenceTagSchema = z.enum([
  'case-study',
  'live-product',
  'test-suite',
  'benchmark',
  'diagram',
  'paper',
  'audit',
]);
export type EvidenceTag = z.infer<typeof EvidenceTagSchema>;

export const SignalLayerSchema = z.enum(['program', 'indexer', 'api', 'product']);
export type SignalLayer = z.infer<typeof SignalLayerSchema>;

export const ProjectSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  tagline: z.string(),
  summary: z.string(),
  primaryLane: MacroLaneSchema,
  secondaryLanes: z.array(MacroLaneSchema).default([]),
  ecosystem: EcosystemSchema,
  devAreas: z.array(DevAreaSchema),
  stage: ProjectStageSchema,
  scopeTier: ScopeTierSchema,
  account: z.enum(['pya-h', 'pydea-rs', 'pa-ya', 'commercial']),
  primaryRepository: z
    .object({
      url: z.string(),
      isPrivate: z.boolean(),
    })
    .nullable(),
  secondaryRepositories: z
    .array(
      z.object({
        name: z.string(),
        url: z.string(),
        description: z.string().optional(),
      })
    )
    .default([]),
  liveUrl: z.string().nullable().default(null),
  caseStudySlug: z.string().nullable().default(null),
  languages: z.array(z.string()),
  stack: z.array(z.string()),
  signalLayers: z.array(SignalLayerSchema).default([]),
  evidenceTags: z.array(EvidenceTagSchema).default([]),
  visibility: ProjectVisibilitySchema,
  sourceVisibility: SourceVisibilitySchema,
  ownership: z.string().optional(),
  teamContext: z.string().optional(),
  metrics: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        detail: z.string().optional(),
        claimId: z.string().optional(),
      })
    )
    .default([]),
  claimIds: z.array(z.string()).default([]),
  hasTestSuite: z.boolean().default(false),
  testCount: z.number().optional(),
  featured: z.boolean().default(false),
  featuredOrder: z.number().optional(),
  year: z.number().optional(),
});
export type Project = z.infer<typeof ProjectSchema>;

export type PublicProject = Omit<
  Project,
  | 'primaryLane'
  | 'secondaryLanes'
  | 'ecosystem'
  | 'devAreas'
  | 'stage'
  | 'scopeTier'
  | 'account'
  | 'signalLayers'
  | 'evidenceTags'
  | 'caseStudySlug'
  | 'year'
> & Partial<Pick<
  Project,
  | 'primaryLane'
  | 'secondaryLanes'
  | 'ecosystem'
  | 'devAreas'
  | 'stage'
  | 'scopeTier'
  | 'account'
  | 'signalLayers'
  | 'evidenceTags'
  | 'caseStudySlug'
  | 'year'
>>;

export const ClaimRecordSchema = z.object({
  id: z.string(),
  category: z.enum(['scale', 'performance', 'delivery', 'recognition']),
  metric: z.string(),
  shortLabel: z.string(),
  context: z.string(),
  verificationMethod: z.string(),
  scope: z.string().min(1),
  period: z.string().min(1),
  sourceType: z.enum([
    'public-artifact',
    'employer-approved',
    'candidate-authored',
    'internal-evidence',
  ]),
  sourceUrl: z.string().url().optional(),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  projectIds: z.array(z.string()),
  approval: z.enum(['approved', 'pending-review', 'private']),
  visibility: z.enum(['public', 'private']),
});
export type ClaimRecord = z.infer<typeof ClaimRecordSchema>;

export const SkillRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  domain: z.enum([
    'blockchain',
    'backend',
    'systems',
    'frontend',
    'data-infra',
    'math-ml',
  ]),
  evidenceLevel: z.enum(['production', 'substantial-build', 'working-knowledge']),
  projectIds: z.array(z.string()).min(1),
  experienceIds: z.array(z.string()),
});
export type SkillRecord = z.infer<typeof SkillRecordSchema>;

export const FocusLaneSchema = z.object({
  id: MacroLaneSchema,
  slug: z.string(),
  title: z.string(),
  headline: z.string(),
  openingSummary: z.string(),
  featuredProjectIds: z.array(z.string()).min(3).max(5),
  recommendedProjectIds: z.array(z.string()),
  featuredClaimIds: z.array(z.string()),
  experienceHighlightIds: z.array(z.string()),
  seo: z.object({
    title: z.string().max(70),
    description: z.string().max(165),
  }),
  enabled: z.boolean(),
});
export type FocusLane = z.infer<typeof FocusLaneSchema>;

export const ProfileSchema = z.object({
  name: z.string(),
  handle: z.string(),
  taglines: z.array(z.string()),
  bio: z.string(),
  location: z.string(),
  availability: z.string().optional(),
  email: z.string().email(),
  links: z.record(z.string()),
  education: z.object({
    institution: z.string(),
    degree: z.string(),
    period: z.string(),
    field: z.string(),
    notes: z.string(),
  }),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const ExperienceSchema = z.object({
  id: z.string(),
  role: z.string(),
  company: z.string(),
  employmentType: z.string(),
  period: z.string(),
  location: z.string(),
  description: z.string(),
  highlights: z.array(z.string()),
  projectIds: z.array(z.string()),
  claimIds: z.array(z.string()),
  skills: z.array(z.string()),
});
export type Experience = z.infer<typeof ExperienceSchema>;
