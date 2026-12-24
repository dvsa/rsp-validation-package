import type { z } from 'zod';
import type { penaltySchema } from '../schemas/penalty/penalty.schema.js';

export type Penalty = z.output<typeof penaltySchema>;
