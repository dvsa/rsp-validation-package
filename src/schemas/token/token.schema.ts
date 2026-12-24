import { z } from 'zod';
import { numberValue, penaltyReferenceSchema } from '../common.schema.js';

export const tokenSchema = z
	.object({
		checkBits: z.string(),
		paymentAmount: numberValue,
		docType: z.number(),
		parsedRef: z.string(),
		formattedRef: z.string(),
	})
	.superRefine((value, context) => {
		if (value.checkBits !== '0000') {
			context.addIssue({ code: 'custom', path: ['checkBits'], message: 'check bits not zero' });
			return;
		}

		if (value.paymentAmount >= 10000 || value.paymentAmount < 10) {
			context.addIssue({
				code: 'custom',
				path: ['paymentAmount'],
				message: 'Payment amount must be between 10 and 9999',
			});
			return;
		}

		if (value.docType !== 0 && value.docType !== 1 && value.docType !== 2) {
			context.addIssue({ code: 'custom', path: ['docType'], message: 'Invalid docType value' });
			return;
		}

		if (value.docType !== 1 && (value.parsedRef.length < 12 || value.parsedRef.length > 13)) {
			context.addIssue({ code: 'custom', path: ['parsedRef'], message: 'Invalid reference length' });
			return;
		}

		if (value.docType !== 1) {
			for (const field of ['parsedRef', 'formattedRef'] as const) {
				if (!penaltyReferenceSchema.safeParse(value[field]).success) {
					context.addIssue({ code: 'custom', path: [field], message: 'Invalid reference' });
				}
			}
		}

		if (value.docType === 1 && !/^[1-9][0-9]{0,5}-[0-1]-[1-9][0-9]{0,5}-IM$/.test(value.formattedRef)) {
			context.addIssue({ code: 'custom', path: ['formattedRef'], message: 'Invalid reference' });
		}
	});
