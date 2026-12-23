import type { z } from 'zod';
import type { tokenSchema } from '../schemas/token/token.schema.js';

export type Token = z.output<typeof tokenSchema>;
