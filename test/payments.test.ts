import { expect } from '@jest/globals';

import { paymentSchema as paymentValidation } from '../src/index.ts';
import { createMockPayment } from './data/payment/payment.mock.ts';

let mockPayment: ReturnType<typeof createMockPayment>;

describe('paymentValidation', () => {
	beforeEach(() => {
		mockPayment = createMockPayment();
	});

	it('returns parsed payment data through the public schema', () => {
		const result = paymentValidation.safeParse(mockPayment);
		expect(result.success).toBe(true);
		expect(result.data).toEqual(mockPayment);
		expect(paymentValidation.parse(mockPayment)).toEqual(mockPayment);
	});

	it('returns Zod issues for missing paid payment fields', () => {
		const result = paymentValidation.safeParse({ ...mockPayment, PaymentDetail: {} });
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ path: ['PaymentDetail', 'PaymentRef'] }),
				expect.objectContaining({ path: ['PaymentDetail', 'PaymentAmount'] }),
				expect.objectContaining({ path: ['PaymentDetail', 'PaymentDate'] }),
				expect.objectContaining({ path: ['PaymentDetail', 'PaymentMethod'] }),
			])
		);
	});

	describe('when a valid FPN payment is passed for validation', () => {
		it('should return valid set to true', () => {
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when a valid IM payment is passed for validation', () => {
		it('should return valid set to true', () => {
			mockPayment.PenaltyReference = '1234561123456';
			mockPayment.PenaltyType = 'IM';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when an empty payment is passed for validation', () => {
		const emptyPayment = {};
		it('should return a fail with message', () => {
			const paymentValidationResult = paymentValidation.safeParse(emptyPayment);
			expect(paymentValidationResult.success).toBe(false);
		});
	});

	describe('when PaymentAmount is <10', () => {
		it('should return a fail with message', () => {
			mockPayment.PaymentDetail.PaymentAmount = 9;
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PaymentDetail.PaymentAmount')
				)
			).toBe(true);
		});
	});

	describe('when PaymentAmount is >9999', () => {
		it('should return a fail with message', () => {
			mockPayment.PaymentDetail.PaymentAmount = 10000;
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PaymentDetail.PaymentAmount')
				)
			).toBe(true);
		});
	});

	describe('when PaymentType is not IM, CDN or FPN', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyType = 'FPX';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) => issue.path.map(String).join('.').includes('PenaltyType'))
			).toBe(true);
		});
	});

	describe('when PenaltyStatus is not PAID or UNPAID', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyStatus = 'PENDING';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) => issue.path.map(String).join('.').includes('PenaltyStatus'))
			).toBe(true);
		});
	});

	describe('when PenaltyReference contains anything other than numbers', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyReference = 'ABC-123!XYZ-123';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PenaltyReference')
				)
			).toBe(true);
		});
	});

	describe('when PenaltyReference less than 12 characters', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyReference = '12345678901';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PenaltyReference')
				)
			).toBe(true);
		});
	});
	describe('when PenaltyReference greater than 13', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyReference = '12345678901234';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PenaltyReference')
				)
			).toBe(true);
		});
	});

	describe('when IM 7th number must be 1 or 0', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyReference = '1234567123456';
			mockPayment.PenaltyType = 'IM';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(paymentValidationResult.error.issues[0].message).toBe('Invalid Payment Reference');
		});
	});

	describe('when UNPAID PenaltyStatus and payment details not {}', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyStatus = 'UNPAID';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(
				paymentValidationResult.error.issues.some((issue) => issue.path.map(String).join('.').includes('PaymentDetail'))
			).toBe(true);
		});
	});

	describe('when PAID PenaltyStatus and payment details {}', () => {
		it('should return a fail with message', () => {
			mockPayment.PenaltyStatus = 'PAID';
			const paymentValidationResult = paymentValidation.safeParse({ ...mockPayment, PaymentDetail: {} });
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(
				paymentValidationResult.error.issues.some((issue) => issue.path.map(String).join('.').includes('PaymentDetail'))
			).toBe(true);
		});
	});

	it.each(['PaymentRef', 'PaymentAmount', 'PaymentDate', 'PaymentMethod'])(
		'rejects a paid payment without %s',
		(field) => {
			const result = paymentValidation.safeParse({
				...mockPayment,
				PaymentDetail: { ...mockPayment.PaymentDetail, [field]: undefined },
			});
			if (result.success) {
				throw new Error('Expected validation to fail');
			}
			expect(
				result.error.issues.some((issue) => issue.path.map(String).join('.').includes(`PaymentDetail.${field}`))
			).toBe(true);
		}
	);

	it('accepts a paid payment without an authorisation code', () => {
		const payment = { ...mockPayment, PaymentDetail: { ...mockPayment.PaymentDetail, AuthCode: undefined } };
		expect(paymentValidation.safeParse(payment).success).toBe(true);
	});

	describe('when UNPAID PenaltyStatus and payment details are {}', () => {
		it('should return as valid', () => {
			mockPayment.PenaltyStatus = 'UNPAID';
			const paymentValidationResult = paymentValidation.safeParse({ ...mockPayment, PaymentDetail: {} });
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when PAID and no payment method', () => {
		it('should return valid set to false', () => {
			mockPayment.PaymentDetail.PaymentMethod = '';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PaymentDetail.PaymentMethod')
				)
			).toBe(true);
		});
	});

	describe('when PAID and payment method CASH', () => {
		it('should return valid set to true', () => {
			mockPayment.PaymentDetail.PaymentMethod = 'CASH';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when PAID and payment method CHEQUE', () => {
		it('should return valid set to true', () => {
			mockPayment.PaymentDetail.PaymentMethod = 'CHEQUE';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when PAID and payment method CARD', () => {
		it('should return valid set to true', () => {
			mockPayment.PaymentDetail.PaymentMethod = 'CARD';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when PAID and payment method POSTAL', () => {
		it('should return valid set to true', () => {
			mockPayment.PaymentDetail.PaymentMethod = 'POSTAL';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			expect(paymentValidationResult.success).toBe(true);
		});
	});

	describe('when PAID and payment method Not one of the options', () => {
		it('should return valid set to false', () => {
			mockPayment.PaymentDetail.PaymentMethod = 'NONSENSE';
			const paymentValidationResult = paymentValidation.safeParse(mockPayment);
			if (paymentValidationResult.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				paymentValidationResult.error.issues.some((issue) =>
					issue.path.map(String).join('.').includes('PaymentDetail.PaymentMethod')
				)
			).toBe(true);
		});
	});

	describe('when PaymentRef contains hyphens', () => {
		it('should return valid set to true', () => {
			mockPayment.PaymentDetail.PaymentRef = 'ECMS-01-20190131-151909-F38F9FC5';
			const { success } = paymentValidation.safeParse(mockPayment);
			expect(success).toBe(true);
		});
	});

	describe('when PaymentRef is invalid', () => {
		it('should return valid set to false', () => {
			mockPayment.PaymentDetail.PaymentRef = 'ecms-01-20190131-151909-f38f9fc5';
			const result = paymentValidation.safeParse(mockPayment);
			if (result.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				result.error.issues.some((issue) => issue.path.map(String).join('.').includes('PaymentDetail.PaymentRef'))
			).toBe(true);
		});
	});

	describe('when auth code is invalid', () => {
		it('should return valid set to false', () => {
			mockPayment.PaymentDetail.AuthCode = '<invalid />';
			const result = paymentValidation.safeParse(mockPayment);
			if (result.success) {
				throw new Error('Expected validation to fail');
			}

			expect(
				result.error.issues.some((issue) => issue.path.map(String).join('.').includes('PaymentDetail.AuthCode'))
			).toBe(true);
		});
	});
});
