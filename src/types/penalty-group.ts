import type { z } from 'zod';
import type { penaltyGroupSchema } from '../schemas/penalty/penalty-group.schema.js';

export type PenaltyGroup = z.output<typeof penaltyGroupSchema>;
