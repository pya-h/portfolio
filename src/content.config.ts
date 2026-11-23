import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    projectId: z.string(),
    lane: z.enum(['protocols', 'backend', 'systems']),
    scopeTier: z.enum(['L4', 'L3', 'L2', 'L1']),
    narrativeSections: z.array(z.enum(['story', 'challenges'])).default([]),
    featuredMetrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    technologies: z.array(z.string()),
  }).strict(),
});

export const collections = {
  'case-studies': caseStudies,
};
