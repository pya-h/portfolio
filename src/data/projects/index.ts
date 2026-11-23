import { ProjectSchema, type Project } from '../../utils/schema';
import { blockchainProjects } from './blockchain-protocols';
import { ammResearchProjects } from './amm-research';
import { backendProjects } from './backend-data';
import { systemsProjects } from './systems-tools';
import { fullstackProjects } from './fullstack-native';
import { mlProjects } from './ml-data';

const rawProjects: Project[] = [
  ...blockchainProjects,
  ...ammResearchProjects,
  ...backendProjects,
  ...systemsProjects,
  ...fullstackProjects,
  ...mlProjects,
];

// Validate all projects at build time
export const allProjects: Project[] = rawProjects.map((p) => {
  const result = ProjectSchema.safeParse(p);
  if (!result.success) {
    throw new Error(
      `Invalid project record for "${p.id}": ${JSON.stringify(result.error.issues, null, 2)}`
    );
  }
  return result.data;
});
