import type { z } from 'zod';
import type { groupPaymentSchema } from '../schemas/payment/group-payment.schema.js';

export type GroupPayment = z.output<typeof groupPaymentSchema>;
