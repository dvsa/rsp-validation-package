import { z } from 'zod';
import {
	alphanumericString,
	isValidImPenaltyReference,
	nonEmptyString,
	nonNegativeIntegerValue,
	numberValue,
	penaltyReferenceSchema,
	penaltyTypeSchema,
} from '../common.schema.js';

const paymentDetailsSchema = z.strictObject({
	PaymentRef: nonEmptyString.regex(/^[A-Z0-9-]*$/),
	AuthCode: alphanumericString.optional(),
	PaymentAmount: numberValue.pipe(z.int().min(10).max(9999)),
	PaymentDate: nonNegativeIntegerValue,
	PaymentMethod: z.enum(['CARD', 'CNP', 'CHEQUE', 'CASH', 'POSTAL']),
});

const commonPaymentFields = {
	PenaltyReference: penaltyReferenceSchema,
	PenaltyType: penaltyTypeSchema,
};

export const paymentSchema = z
	.discriminatedUnion('PenaltyStatus', [
		z.strictObject({
			...commonPaymentFields,
			PenaltyStatus: z.literal('PAID'),
			PaymentDetail: paymentDetailsSchema,
		}),
		z.strictObject({
			...commonPaymentFields,
			PenaltyStatus: z.literal('UNPAID'),
			PaymentDetail: z.strictObject({}),
		}),
	])
	.superRefine(({ PenaltyReference, PenaltyType }, context) => {
		if (PenaltyType !== 'IM') {
			return;
		}

		if (!isValidImPenaltyReference(PenaltyReference)) {
			context.addIssue({
				code: 'custom',
				path: ['PenaltyReference'],
				message: 'Invalid Payment Reference',
			});
		}
	});
