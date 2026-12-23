import { expect } from '@jest/globals';

import { tokenSchema as tokenValidation } from '../src/index.ts';
import { createMockToken } from './data/token/token.mock.ts';

describe('tokenValidation', () => {
	let mockToken: ReturnType<typeof createMockToken>;

	beforeEach(() => {
		mockToken = createMockToken();
	});

	describe('when a valid  token is passed for validation', () => {
		it('should return valid set to true', () => {
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			expect(tokenValidationResult.success).toBe(true);
		});
	});

	it('rejects a numeric string for paymentAmount', () => {
		expect(tokenValidation.safeParse({ ...mockToken, paymentAmount: '50' }).success).toBe(false);
	});

	it('rejects an undefined paymentAmount', () => {
		expect(tokenValidation.safeParse({ ...mockToken, paymentAmount: undefined }).success).toBe(false);
	});

	it.each([0, 2])('requires numeric parsed and formatted references for document type %s', (docType) => {
		for (const field of ['parsedRef', 'formattedRef']) {
			const result = tokenValidation.safeParse({ ...mockToken, docType, [field]: 'ABCDEFGHIJKL' });
			if (result.success) {
				throw new Error('Expected validation to fail');
			}
			expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: [field] })]));
		}
	});

	describe('when checkbits are not all zero', () => {
		it('should return a fail with message', () => {
			mockToken.checkBits = '0101';
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('check bits not zero');
		});
	});

	describe('when paymentAmount is less than 10', () => {
		it('should return a fail with message', () => {
			mockToken.paymentAmount = 9;
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Payment amount must be between 10 and 9999');
		});
	});

	describe('when paymentAmount is greater than 9999', () => {
		it('should return a fail with message', () => {
			mockToken.paymentAmount = 10000;
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Payment amount must be between 10 and 9999');
		});
	});

	describe('when docType is not 0,1 or 2', () => {
		it('should return a fail with message', () => {
			mockToken.docType = 3;
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Invalid docType value');
		});
	});

	describe('when docType is 0 or 2 and parsedRef length less than 12', () => {
		it('should return a fail with message', () => {
			mockToken.parsedRef = '12345678';
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Invalid reference length');
		});
	});

	describe('when docType is 0 or 2 and parsedRef length greater than 13', () => {
		it('should return a fail with message', () => {
			mockToken.parsedRef = '12345678901234';
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Invalid reference length');
		});
	});

	describe('when docType is 1 and formattedRef is not correct', () => {
		it('should return a fail with message', () => {
			mockToken.formattedRef = '123456-2-123456-IM';
			mockToken.docType = 1;
			const tokenValidationResult = tokenValidation.safeParse(mockToken);
			if (tokenValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(tokenValidationResult.error.issues[0].message).toBe('Invalid reference');
		});
	});
});
