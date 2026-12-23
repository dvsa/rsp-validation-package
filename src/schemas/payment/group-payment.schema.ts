import { z } from 'zod';
import { alphanumericString, nonEmptyString, nonNegativeIntegerValue, penaltyTypeSchema } from '../common.schema.js';
import { penaltyIdSchema } from '../penalty/penalty-id.schema.js';

export const groupPaymentSchema = z
	.strictObject({
		PaymentCode: nonEmptyString,
		PenaltyType: penaltyTypeSchema,
		PaymentDetail: z.strictObject({
			PaymentMethod: z.enum(['CARD', 'CNP', 'CASH', 'CHEQUE', 'POSTAL_ORDER']),
			PaymentRef: nonEmptyString,
			AuthCode: alphanumericString.optional(),
			PaymentAmount: z.int().min(10).max(9999),
			PaymentDate: nonNegativeIntegerValue,
		}),
		PenaltyIds: z.array(penaltyIdSchema).min(1),
	})
	.superRefine(({ PenaltyType, PaymentDetail, PenaltyIds }, context) => {
		const suffix = `_${PenaltyType}`;

		if (PenaltyType === 'IM' && ['CHEQUE', 'POSTAL_ORDER'].includes(PaymentDetail.PaymentMethod)) {
			context.addIssue({
				code: 'custom',
				path: ['PaymentDetail', 'PaymentMethod'],
				message: 'Cheque and postal order are not allowed for immobilisation payments',
			});
		}

		PenaltyIds.forEach((id, index) => {
			if (!id.endsWith(suffix)) {
				context.addIssue({
					code: 'custom',
					path: ['PenaltyIds', index],
					message: `Penalty ID must end with ${suffix}`,
				});
			}
		});

		if (new Set(PenaltyIds).size !== PenaltyIds.length) {
			context.addIssue({
				code: 'custom',
				path: ['PenaltyIds'],
				message: 'Penalty IDs must be unique',
			});
		}
	});
