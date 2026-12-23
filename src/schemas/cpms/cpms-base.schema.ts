import { z } from 'zod';
import { isoDateValue, nonEmptyString, penaltyReferenceSchema, tokenString } from '../common.schema.js';

const currentOrFutureDate = isoDateValue.refine(
	(value) => value >= new Date().toISOString().slice(0, 10),
	'Date must be today or later'
);
const currencyAmountString = z.string().regex(/^-?\d+\.\d{2}$/);

const addressSchema = z.strictObject({
	line_1: z.string().max(150),
	line_2: z.string().max(150).nullable().optional(),
	line_3: z.string().max(150).nullable().optional(),
	line_4: z.string().max(150).nullable().optional(),
	city: z.string().min(2).max(150),
	postcode: z.string().min(5).max(10),
});

const paymentDataSchema = z
	.strictObject({
		line_identifier: z.string().regex(/^[0-9]+$/),
		amount: currencyAmountString,
		net_amount: currencyAmountString,
		tax_amount: currencyAmountString,
		allocated_amount: currencyAmountString,
		tax_code: z.literal('O'),
		tax_rate: z.literal('0'),
		sales_reference: nonEmptyString,
		product_reference: z.literal('RoadSidePayments'),
		product_description: z.enum(['Fixed Penalties', 'Immobilisation', 'Court Deposits']),
		invoice_date: currentOrFutureDate,
		receiver_reference: tokenString,
		receiver_name: z.literal('DVSA RSP'),
		receiver_address: addressSchema,
		rule_start_date: currentOrFutureDate,
		deferment_period: z.literal('1'),
		sales_person_reference: z.enum(['Enforcement', 'Impounding']),
		user_id: nonEmptyString,
	})
	.superRefine(({ product_description, sales_reference }, context) => {
		if (product_description !== 'Immobilisation' && !penaltyReferenceSchema.safeParse(sales_reference).success) {
			context.addIssue({ code: 'custom', path: ['sales_reference'], message: 'Invalid reference' });
		}
	});

export const cpmsPayloadBaseSchema = z.strictObject({
	total_amount: currencyAmountString
		.refine((value) => Number(value) >= 10 && Number(value) <= 9999, 'Total amount must be between 10 and 9999')
		.refine((value) => Number.isInteger(Number(value)), 'Total amount must be a whole number')
		.optional(),
	customer_reference: nonEmptyString,
	scope: z.enum(['CARD', 'CHEQUE', 'CNP', 'CASH', 'POSTAL_ORDER', 'REPORT', 'CHARGE_BACK', 'CHEQUE_RD']),
	country_code: z.literal('GB'),
	customer_manager_name: z.string().regex(/^[a-z]+$/),
	customer_name: z.literal('DVSA RSP'),
	customer_address: addressSchema.optional(),
	payment_data: z.array(paymentDataSchema).min(1).optional(),
});
