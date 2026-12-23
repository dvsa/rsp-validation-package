import { expect } from '@jest/globals';

import { paymentSchema, penaltyGroupSchema, penaltySchema } from '../src/index.ts';
import { createMockPenaltyGroup } from './data/penalty/penalty-group.mock.ts';
import { createMockUnpaidPenalty } from './data/penalty/penalty.mock.ts';

const mockPenalty = createMockUnpaidPenalty();
const mockPenaltyGroup = createMockPenaltyGroup();

describe('penalty schemas', () => {
	it('accepts a valid individual penalty and group', () => {
		expect(penaltySchema.safeParse(mockPenalty).success).toBe(true);
		expect(penaltyGroupSchema.safeParse(mockPenaltyGroup).success).toBe(true);
	});

	it.each([
		[-1, false],
		[0, true],
	])('validates payment date %s for payments and penalties', (paymentDate, valid) => {
		const penalty = { ...mockPenalty, Value: { ...mockPenalty.Value, paymentDate } };
		const payment = {
			PenaltyReference: '123456789012',
			PenaltyType: 'FPN',
			PenaltyStatus: 'PAID',
			PaymentDetail: {
				PaymentRef: 'REF123',
				PaymentMethod: 'CARD',
				PaymentAmount: 10,
				PaymentDate: paymentDate,
			},
		};
		const paymentResult = paymentSchema.safeParse(payment);
		expect(paymentResult.success).toBe(valid);
		if (!valid) {
			if (paymentResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(paymentResult.error.issues).toEqual(
				expect.arrayContaining([expect.objectContaining({ path: ['PaymentDetail', 'PaymentDate'] })])
			);
		}
		expect(penaltySchema.safeParse(penalty).success).toBe(valid);
		expect(penaltyGroupSchema.safeParse({ ...mockPenaltyGroup, Penalties: [penalty] }).success).toBe(valid);
	});

	it.each(['FPN', 'CDN'])('requires a numeric %s reference for individual and grouped penalties', (penaltyType) => {
		const penalty = {
			...mockPenalty,
			ID: `ABCDEFGHIJKL_${penaltyType}`,
			Value: { ...mockPenalty.Value, penaltyType, referenceNo: 'ABCDEFGHIJKL' },
		};

		const individual = penaltySchema.safeParse(penalty);
		const group = penaltyGroupSchema.safeParse({ ...mockPenaltyGroup, Penalties: [penalty] });
		if (individual.success) {
			throw new Error('Expected validation to fail');
		}
		expect(individual.error.issues).toEqual(
			expect.arrayContaining([expect.objectContaining({ path: ['Value', 'referenceNo'] })])
		);
		if (group.success) {
			throw new Error('Expected validation to fail');
		}
		expect(group.error.issues).toEqual(
			expect.arrayContaining([expect.objectContaining({ path: ['Penalties', 0, 'Value', 'referenceNo'] })])
		);
	});

	it.each([
		['012345678901', true],
		['0123456789012', true],
		['12345678901', false],
		['12345678901234', false],
	])('applies the same numeric reference rule to payments and penalties: %s', (reference, valid) => {
		for (const penaltyType of ['FPN', 'CDN']) {
			const penalty = {
				...mockPenalty,
				ID: `${reference}_${penaltyType}`,
				Value: { ...mockPenalty.Value, penaltyType, referenceNo: reference },
			};
			const payment = {
				PenaltyReference: reference,
				PenaltyType: penaltyType,
				PenaltyStatus: 'UNPAID',
				PaymentDetail: {},
			};
			expect(penaltySchema.safeParse(penalty).success).toBe(valid);
			expect(penaltyGroupSchema.safeParse({ ...mockPenaltyGroup, Penalties: [penalty] }).success).toBe(valid);
			expect(paymentSchema.safeParse(payment).success).toBe(valid);
		}
	});

	it('requires Value for both an individual penalty and a group entry', () => {
		const penaltyWithoutValue = { ...mockPenalty, Value: undefined };
		const groupWithoutPenaltyValue = { ...mockPenaltyGroup, Penalties: [penaltyWithoutValue] };

		expect(penaltySchema.safeParse(penaltyWithoutValue).success).toBe(false);
		const result = penaltyGroupSchema.safeParse(groupWithoutPenaltyValue);
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues.some((issue) => issue.path.map(String).join('.').includes('Penalties'))).toBe(true);
		expect(result.error.issues.some((issue) => issue.path.map(String).join('.').includes('Value'))).toBe(true);
	});

	it('validates group entry values and the individual penalty reference', () => {
		const invalidGroupPenalty = { ...mockPenalty, Value: { ...mockPenalty.Value, paymentStatus: 'INVALID' } };
		const invalidIndividualPenalty = { ...mockPenalty, ID: '987654321098_FPN' };

		expect(penaltyGroupSchema.safeParse({ ...mockPenaltyGroup, Penalties: [invalidGroupPenalty] }).success).toBe(false);
		expect(penaltySchema.safeParse(invalidIndividualPenalty).success).toBe(false);
	});

	it('accepts a group containing a correctly formatted IM penalty', () => {
		const imPenalty = {
			...mockPenalty,
			ID: '0123451000123_IM',
			Value: { ...mockPenalty.Value, penaltyType: 'IM', referenceNo: '12345-1-123-IM' },
		};

		expect(penaltyGroupSchema.safeParse({ ...mockPenaltyGroup, Penalties: [mockPenalty, imPenalty] }).success).toBe(
			true
		);
	});

	it.each(['0-1-12-IM', '12-1-0-IM'])('rejects an IM reference with a zero segment: %s', (referenceNo) => {
		const penalty = {
			...mockPenalty,
			ID: '0000121000012_IM',
			Value: { ...mockPenalty.Value, penaltyType: 'IM', referenceNo },
		};
		const result = penaltySchema.safeParse(penalty);

		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ path: ['Value', 'referenceNo'], message: 'Invalid referenceNo' }),
			])
		);
	});

	it('rejects an invalid IM penalty ID', () => {
		const penalty = {
			...mockPenalty,
			ID: 'INVALID_IM',
			Value: { ...mockPenalty.Value, penaltyType: 'IM', referenceNo: '12-1-12-IM' },
		};
		const result = penaltySchema.safeParse(penalty);

		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues).toEqual(
			expect.arrayContaining([expect.objectContaining({ path: ['ID'], message: 'Invalid ID' })])
		);
	});

	it.each([
		['FPN reference', { ...mockPenalty, ID: '987654321098_FPN' }],
		['penalty type', { ...mockPenalty, Value: { ...mockPenalty.Value, penaltyType: 'CDN' } }],
		[
			'IM reference',
			{
				...mockPenalty,
				ID: '0123451000124_IM',
				Value: { ...mockPenalty.Value, penaltyType: 'IM', referenceNo: '12345-1-123-IM' },
			},
		],
	])('rejects a grouped penalty with a mismatched %s', (_description, invalidPenalty) => {
		const result = penaltyGroupSchema.safeParse({
			...mockPenaltyGroup,
			Penalties: [mockPenalty, invalidPenalty],
		});

		expect(penaltySchema.safeParse(invalidPenalty).success).toBe(false);
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues.some((issue) => issue.path.map(String).join('.').includes('Penalties.1.ID'))).toBe(true);
	});
});
