import { z } from 'zod';
import { nonEmptyString, numberValue } from '../common.schema.js';
import { penaltySchema } from './penalty.schema.js';

export const penaltyGroupSchema = z.strictObject({
	Offset: numberValue,
	Timestamp: numberValue,
	Location: nonEmptyString,
	SiteCode: numberValue,
	VehicleRegistration: z.string().regex(/^[A-Z0-9a-z]{1,21}$/),
	Penalties: z
		.array(penaltySchema)
		.min(1)
		.refine((penalties) => new Set(penalties.map((penalty) => penalty.ID)).size === penalties.length, {
			message: 'Penalty IDs must be unique',
		}),
	fpnPaymentStartTime: numberValue.optional(),
	imPaymentStartTime: numberValue.optional(),
	cdnPaymentStartTime: numberValue.optional(),
});
