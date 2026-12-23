import { expect } from '@jest/globals';

import { cpmsGroupPaymentSchema } from '../src/index.ts';
import { cpmsPayloadBaseSchema } from '../src/schemas/cpms/cpms-base.schema.ts';
import { createPayment } from './data/cpms/payment.mock.ts';

const paymentMethods = ['CARD', 'CNP', 'CASH', 'CHEQUE', 'POSTAL_ORDER'] as const;

describe('CPMS total amount', () => {
	it.each(paymentMethods)('requires total_amount for %s payments', (scope) => {
		const result = cpmsGroupPaymentSchema.safeParse({ ...createPayment(scope), total_amount: undefined });

		expect(result.success).toBe(false);
	});

	describe('CPMS group payment schema', () => {
		it.each([
			['CARD', 'redirect_uri'],
			['CNP', 'redirect_uri'],
			['CASH', 'slip_number'],
			['CASH', 'batch_number'],
			['CASH', 'receipt_date'],
			['CHEQUE', 'slip_number'],
			['CHEQUE', 'batch_number'],
			['CHEQUE', 'receipt_date'],
			['CHEQUE', 'cheque_date'],
			['CHEQUE', 'cheque_number'],
			['CHEQUE', 'name_on_cheque'],
			['POSTAL_ORDER', 'slip_number'],
			['POSTAL_ORDER', 'batch_number'],
			['POSTAL_ORDER', 'receipt_date'],
			['POSTAL_ORDER', 'postal_order_number'],
		] as const)('requires %s payments to include %s', (scope, field) => {
			const result = cpmsGroupPaymentSchema.safeParse({ ...createPayment(scope), [field]: undefined });

			if (result.success) {
				throw new Error('Expected validation to fail');
			}
			expect(result.error.issues).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ path: [field], message: `${field} is required for scope ${scope}` }),
				])
			);
		});

		it.each(paymentMethods)('requires customer address and payment data for %s payments', (scope) => {
			const payment = createPayment(scope);

			for (const field of ['customer_address', 'payment_data']) {
				const result = cpmsGroupPaymentSchema.safeParse({ ...payment, [field]: undefined });

				expect(result.success).toBe(false);
				if (!result.success) {
					expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: [field] })]));
				}
			}
		});

		it('requires the receiver address on each payment line', () => {
			const payment = createPayment('CARD');
			const result = cpmsGroupPaymentSchema.safeParse({
				...payment,
				payment_data: [{ ...payment.payment_data[0], receiver_address: undefined }],
			});

			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues).toEqual(
					expect.arrayContaining([expect.objectContaining({ path: ['payment_data', 0, 'receiver_address'] })])
				);
			}
		});

		it.each(['Fixed Penalties', 'Court Deposits'])('validates %s sales references as numeric', (productDescription) => {
			const payment = createPayment('CARD');
			const result = cpmsGroupPaymentSchema.safeParse({
				...payment,
				payment_data: [
					{
						...payment.payment_data[0],
						product_description: productDescription,
						sales_reference: 'ABCDEFGHIJKL',
					},
				],
			});

			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues).toEqual(
					expect.arrayContaining([expect.objectContaining({ path: ['payment_data', 0, 'sales_reference'] })])
				);
			}
		});

		it('accepts omitted or null optional address lines', () => {
			const payment = createPayment('CARD');
			const result = cpmsGroupPaymentSchema.safeParse({
				...payment,
				customer_address: { ...payment.customer_address, line_2: null },
			});

			expect(result.success).toBe(true);
		});

		it('validates required address fields against the CPMS length constraints', () => {
			const payment = createPayment('CARD');
			const result = cpmsGroupPaymentSchema.safeParse({
				...payment,
				customer_address: { ...payment.customer_address, city: 'A', postcode: '1234' },
			});

			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues).toEqual(
					expect.arrayContaining([
						expect.objectContaining({ path: ['customer_address', 'city'] }),
						expect.objectContaining({ path: ['customer_address', 'postcode'] }),
					])
				);
			}
		});

		it('extends the shared fields and accepts payment-method fields', () => {
			const payment = createPayment('CARD');

			expect(cpmsGroupPaymentSchema.safeParse(payment).success).toBe(true);
			expect(cpmsPayloadBaseSchema.safeParse(payment).success).toBe(false);
		});

		it('enforces shared field validation', () => {
			const payment = { ...createPayment('CARD'), country_code: 'US' };

			expect(cpmsGroupPaymentSchema.safeParse(payment).success).toBe(false);
		});

		it('rejects fields belonging to a different payment method', () => {
			const payment = { ...createPayment('CARD'), slip_number: '1' };

			expect(cpmsGroupPaymentSchema.safeParse(payment).success).toBe(false);
		});
	});

	it.each(['10.00', '80.00', '9999.00'])('accepts and preserves the currency string %s', (totalAmount) => {
		const result = cpmsGroupPaymentSchema.safeParse({
			...createPayment('CARD'),
			total_amount: totalAmount,
		});

		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.total_amount).toBe(totalAmount);
		}
	});

	it.each([10, '10.5', '9.99', '100.50', '9999.01', '-10.00'])('rejects invalid currency input %s', (totalAmount) => {
		const result = cpmsGroupPaymentSchema.safeParse({
			...createPayment('CARD'),
			total_amount: totalAmount,
		});

		expect(result.success).toBe(false);
	});

	it.each(['REPORT', 'CHARGE_BACK', 'CHEQUE_RD'])('rejects non-payment scope %s', (scope) => {
		const result = cpmsGroupPaymentSchema.safeParse({
			...createPayment('CARD'),
			scope,
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: ['scope'] })]));
		}
	});

	it('keeps payment fields optional in the shared base', () => {
		const result = cpmsPayloadBaseSchema.safeParse({
			scope: 'REPORT',
			customer_reference: 'reference',
			country_code: 'GB',
			customer_manager_name: 'test',
			customer_name: 'DVSA RSP',
		});

		expect(result.success).toBe(true);
	});
});
