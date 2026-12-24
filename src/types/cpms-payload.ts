import type { z } from 'zod';
import type { cpmsGroupPaymentSchema } from '../schemas/cpms/cpms-group-payment.schema.js';

export type CpmsPayload = z.output<typeof cpmsGroupPaymentSchema>;
