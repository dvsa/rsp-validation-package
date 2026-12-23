import { expect, jest } from '@jest/globals';

import { cpmsGroupPaymentSchema as cpmsTransactionValidation } from '../src/index.ts';
import cpmsPayloadSampleCard from './data/cpms/payment-card.mock.ts';
import cpmsPayloadSampleCash from './data/cpms/payment-cash.mock.ts';
import cpmsPayloadSampleCheque from './data/cpms/payment-cheque.mock.ts';
import cpmsPayloadSampleCardNotPresent from './data/cpms/payment-cnp.mock.ts';
import cpmsPayloadSampleCardSingleIm from './data/cpms/payment-im.mock.ts';
import cpmsPayloadSamplePostal from './data/cpms/payment-postal-order.mock.ts';
import { createPayment, createPaymentLine } from './data/cpms/payment.mock.ts';

describe('cpmsTransactionValidation', () => {
	it('checks invoice and rule start dates against the current UTC date after midnight', () => {
		const beforeMidnightDate = new Date();
		const beforeMidnight = new Date(
			Date.UTC(
				beforeMidnightDate.getUTCFullYear(),
				beforeMidnightDate.getUTCMonth(),
				beforeMidnightDate.getUTCDate(),
				23,
				59
			)
		);
		const today = beforeMidnight.toISOString().slice(0, 10);
		const payment = createPayment('CARD', [createPaymentLine('1', '111111111111')]);
		const paymentForDate = (date: string) => ({
			...payment,
			payment_data: payment.payment_data.map((line) => ({
				...line,
				invoice_date: date,
				rule_start_date: date,
			})),
		});

		jest.useFakeTimers().setSystemTime(beforeMidnight);
		try {
			expect(cpmsTransactionValidation.safeParse(paymentForDate(today)).success).toBe(true);
			jest.advanceTimersByTime(60_000);

			const result = cpmsTransactionValidation.safeParse(paymentForDate(today));
			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues).toEqual(
					expect.arrayContaining([
						expect.objectContaining({ path: ['payment_data', 0, 'invoice_date'] }),
						expect.objectContaining({ path: ['payment_data', 0, 'rule_start_date'] }),
					])
				);
			}

			const newToday = new Date().toISOString().slice(0, 10);
			expect(cpmsTransactionValidation.safeParse(paymentForDate(newToday)).success).toBe(true);

			const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
			expect(cpmsTransactionValidation.safeParse(paymentForDate(tomorrow)).success).toBe(true);
		} finally {
			jest.useRealTimers();
		}
	});

	describe('given exceptional input values are being validated', () => {
		it('rejects a blank object', () => {
			expect(cpmsTransactionValidation.safeParse({}).success).toBe(false);
		});

		it('rejects null', () => {
			expect(cpmsTransactionValidation.safeParse(null).success).toBe(false);
		});
	});

	describe('given a card payment object is being validated', () => {
		it('accepts a valid payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSampleCard).success).toBe(true);
		});

		it("rejects a payment item that doesn't match the payment item schema", () => {
			const result = cpmsTransactionValidation.safeParse({
				...cpmsPayloadSampleCard,
				payment_data: cpmsPayloadSampleCard.payment_data.map((line) => ({
					...line,
					sales_reference: undefined,
				})),
			});

			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues.some((issue) => issue.path.includes('sales_reference'))).toBe(true);
			}
		});

		it('rejects an empty payment_data array', () => {
			const result = cpmsTransactionValidation.safeParse({
				...cpmsPayloadSampleCard,
				payment_data: [],
			});

			expect(result.success).toBe(false);
		});

		it('rejects a property belonging to a cash payment', () => {
			const result = cpmsTransactionValidation.safeParse({
				...cpmsPayloadSampleCard,
				slip_number: 'test',
			});

			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues.some((issue) => issue.path.includes('slip_number'))).toBe(true);
			}
		});
	});

	describe('given a payment containing an immobilisation is being taken', () => {
		it('accepts a valid immobilisation payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSampleCardSingleIm).success).toBe(true);
		});
	});

	describe('given a card not present payment object is being validated', () => {
		it('accepts a valid payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSampleCardNotPresent).success).toBe(true);
		});
	});

	describe('given a cash payment object is being validated', () => {
		it('accepts a valid payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSampleCash).success).toBe(true);
		});
	});

	describe('given a cheque payment object is being validated', () => {
		it('accepts a valid cheque payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSampleCheque).success).toBe(true);
		});
	});

	describe('given a postal order payment object is being validated', () => {
		it('accepts a valid postal order payment object', () => {
			expect(cpmsTransactionValidation.safeParse(cpmsPayloadSamplePostal).success).toBe(true);
		});
	});
});
