import type { z } from 'zod';
import type { paymentSchema } from '../schemas/payment/payment.schema.js';

export type Payment = z.output<typeof paymentSchema>;
