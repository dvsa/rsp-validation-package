import { expect } from '@jest/globals';

import { penaltyGroupSchema as penaltyGroupValidation } from '../src/index.ts';
import { createMockPenaltyGroupSubmission } from './data/penalty/penalty-group-submission.mock.ts';

describe('penaltyGroupValidation', () => {
	let mockPenaltyGroup: ReturnType<typeof createMockPenaltyGroupSubmission>;

	beforeEach(() => {
		mockPenaltyGroup = createMockPenaltyGroupSubmission();
	});

	describe('when a valid penalty group passed for validation', () => {
		it('should return valid set to true', () => {
			const validationResult = penaltyGroupValidation.safeParse(mockPenaltyGroup);

			expect(validationResult.success).toBe(true);
		});
	});

	it('rejects a group without penalties', () => {
		mockPenaltyGroup.Penalties = [];
		const result = penaltyGroupValidation.safeParse(mockPenaltyGroup);
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues.some((issue) => issue.path.map(String).join('.').includes('Penalties'))).toBe(true);
	});

	it('accepts a group with one penalty', () => {
		mockPenaltyGroup.Penalties = [mockPenaltyGroup.Penalties[0]];
		expect(penaltyGroupValidation.safeParse(mockPenaltyGroup).success).toBe(true);
	});

	it('rejects repeated penalty IDs, even when other details differ', () => {
		const penalty = mockPenaltyGroup.Penalties[0];
		mockPenaltyGroup.Penalties.push({
			...penalty,
			Value: { ...penalty.Value, penaltyAmount: 20 },
		});
		const result = penaltyGroupValidation.safeParse(mockPenaltyGroup);
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues).toEqual(
			expect.arrayContaining([expect.objectContaining({ path: ['Penalties'], message: 'Penalty IDs must be unique' })])
		);
	});

	describe('when a blank object passed for validation', () => {
		it('should return valid set to false', () => {
			const validationResult = penaltyGroupValidation.safeParse({});
			expect(validationResult.success).toBe(false);
		});
	});

	describe('when null passed for validation', () => {
		it('should return valid set to false', () => {
			const validationResult = penaltyGroupValidation.safeParse(null);
			expect(validationResult.success).toBe(false);
		});
	});

	describe("when included penalty doesn't match penalty document schema", () => {
		it('should return valid set to false', () => {
			const penalty = { ...mockPenaltyGroup.Penalties[0], ID: undefined };
			const validationResult = penaltyGroupValidation.safeParse({
				...mockPenaltyGroup,
				Penalties: [penalty, ...mockPenaltyGroup.Penalties.slice(1)],
			});
			expect(validationResult.success).toBe(false);
		});
	});

	describe('when vehicle registration is invalid', () => {
		it('should return valid set to false', () => {
			mockPenaltyGroup.VehicleRegistration = 'FHB, FHBGH';
			const { success } = penaltyGroupValidation.safeParse(mockPenaltyGroup);
			expect(success).toBe(false);
		});
	});

	describe('when paymentStartTime is valid', () => {
		it('should pass validation', () => {
			const penaltyGroupValidationResult = penaltyGroupValidation.safeParse({
				...mockPenaltyGroup,
				fpnPaymentStartTime: 1559572341.039,
				imPaymentStartTime: 1559572341.039,
				cdnPaymentStartTime: 1559572341.039,
			});
			expect(penaltyGroupValidationResult.success).toBe(true);
		});
	});
});
