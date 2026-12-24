import { z } from 'zod';
import { nonEmptyString } from '../common.schema.js';
import { cpmsPayloadBaseSchema } from './cpms-base.schema.js';

export const cpmsGroupPaymentSchema = cpmsPayloadBaseSchema
	.extend({
		scope: z.enum(['CARD', 'CNP', 'CASH', 'CHEQUE', 'POSTAL_ORDER']),
		total_amount: cpmsPayloadBaseSchema.shape.total_amount.unwrap(),
		customer_address: cpmsPayloadBaseSchema.shape.customer_address.unwrap(),
		payment_data: cpmsPayloadBaseSchema.shape.payment_data.unwrap(),
		redirect_uri: nonEmptyString.optional(),
		slip_number: nonEmptyString.optional(),
		batch_number: nonEmptyString.optional(),
		receipt_date: nonEmptyString.optional(),
		cheque_date: nonEmptyString.optional(),
		cheque_number: nonEmptyString.optional(),
		name_on_cheque: nonEmptyString.optional(),
		postal_order_number: nonEmptyString.optional(),
	})
	.superRefine((value, context) => {
		const conditionalFields: Record<string, boolean> = {
			redirect_uri: value.scope === 'CARD' || value.scope === 'CNP',
			slip_number: value.scope === 'CASH' || value.scope === 'CHEQUE' || value.scope === 'POSTAL_ORDER',
			batch_number: value.scope === 'CASH' || value.scope === 'CHEQUE' || value.scope === 'POSTAL_ORDER',
			receipt_date: value.scope === 'CASH' || value.scope === 'CHEQUE' || value.scope === 'POSTAL_ORDER',
			cheque_date: value.scope === 'CHEQUE',
			cheque_number: value.scope === 'CHEQUE',
			name_on_cheque: value.scope === 'CHEQUE',
			postal_order_number: value.scope === 'POSTAL_ORDER',
		};

		for (const [field, required] of Object.entries(conditionalFields)) {
			const provided = value[field as keyof typeof value] !== undefined;
			if (required && !provided) {
				context.addIssue({ code: 'custom', path: [field], message: `${field} is required for scope ${value.scope}` });
			} else if (!required && provided) {
				context.addIssue({
					code: 'custom',
					path: [field],
					message: `${field} is not allowed for scope ${value.scope}`,
				});
			}
		}
	});
