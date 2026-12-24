import { expect, it } from '@jest/globals';

import { groupPaymentSchema, penaltyIdSchema } from '../src/index.ts';
import { createMockGroupPaymentRequest } from './data/payment/group-payment.mock.ts';

const request = createMockGroupPaymentRequest();

it.each(['CARD', 'CNP', 'CASH'])('accepts %s for IM group payments', (PaymentMethod) => {
	expect(
		groupPaymentSchema.safeParse({
			...request,
			PaymentDetail: { ...request.PaymentDetail, PaymentMethod },
		}).success
	).toBe(true);
});

it.each(['CHEQUE', 'POSTAL_ORDER'])('rejects %s for IM group payments', (PaymentMethod) => {
	const result = groupPaymentSchema.safeParse({
		...request,
		PaymentDetail: { ...request.PaymentDetail, PaymentMethod },
	});

	if (result.success) {
		throw new Error('Expected validation to fail');
	}
	expect(result.error.issues).toEqual(
		expect.arrayContaining([expect.objectContaining({ path: ['PaymentDetail', 'PaymentMethod'] })])
	);
});

it.each(['FPN', 'CDN'])('continues to accept cheque and postal order for %s group payments', (PenaltyType) => {
	for (const PaymentMethod of ['CHEQUE', 'POSTAL_ORDER']) {
		expect(
			groupPaymentSchema.safeParse({
				...request,
				PenaltyType,
				PenaltyIds: [`123456789012_${PenaltyType}`],
				PaymentDetail: { ...request.PaymentDetail, PaymentMethod },
			}).success
		).toBe(true);
	}
});

it.each([
	['ABC123', true],
	['ABC-123', false],
	['', false],
])('validates auth code %s', (AuthCode, valid) => {
	expect(
		groupPaymentSchema.safeParse({
			...request,
			PaymentDetail: { ...request.PaymentDetail, AuthCode },
		}).success
	).toBe(valid);
});

it.each(['PaymentCode', 'PenaltyType', 'PaymentDetail', 'PenaltyIds'])('requires %s', (field) => {
	expect(groupPaymentSchema.safeParse({ ...request, [field]: undefined }).success).toBe(false);
});

it.each(['PaymentMethod', 'PaymentRef', 'PaymentAmount', 'PaymentDate'])('requires PaymentDetail.%s', (field) => {
	expect(
		groupPaymentSchema.safeParse({
			...request,
			PaymentDetail: { ...request.PaymentDetail, [field]: undefined },
		}).success
	).toBe(false);
});

it.each([
	[9, false],
	[10, true],
	[9999, true],
	[10000, false],
	[100.5, false],
])('validates payment amount %s', (PaymentAmount, valid) => {
	expect(
		groupPaymentSchema.safeParse({
			...request,
			PaymentDetail: { ...request.PaymentDetail, PaymentAmount },
		}).success
	).toBe(valid);
});

it.each([
	[0, true],
	[-1, false],
	[1700000000.5, false],
])('validates payment date %s', (PaymentDate, valid) => {
	expect(
		groupPaymentSchema.safeParse({
			...request,
			PaymentDetail: { ...request.PaymentDetail, PaymentDate },
		}).success
	).toBe(valid);
});

it.each([
	[[], 'empty list'],
	[[''], 'empty ID'],
	[['_IM'], 'missing reference'],
	[['0123451000123_IM', '0123451000123_IM'], 'duplicate IDs'],
	[['123456789012_FPN'], 'wrong penalty type'],
])('rejects %s (%s)', (PenaltyIds) => {
	expect(groupPaymentSchema.safeParse({ ...request, PenaltyIds }).success).toBe(false);
});

it.each([
	['123456789012_FPN', 'FPN', true],
	['0123456789012_FPN', 'FPN', true],
	['123456789012_CDN', 'CDN', true],
	['0123451000123_IM', 'IM', true],
	['---_FPN', 'FPN', false],
	['123_FPN', 'FPN', false],
	['12345678901234_CDN', 'CDN', false],
	['123456789012_IM', 'IM', false],
	['0123452000123_IM', 'IM', false],
	['0000001000123_IM', 'IM', false],
	['0123451000000_IM', 'IM', false],
	['123456789012_FPN_extra', 'FPN', false],
])('validates the shared penalty ID format %s', (id, PenaltyType, valid) => {
	expect(penaltyIdSchema.safeParse(id).success).toBe(valid);
	const result = groupPaymentSchema.safeParse({ ...request, PenaltyType, PenaltyIds: [id] });
	expect(result.success).toBe(valid);
	if (!valid) {
		if (result.success) {
			throw new Error('Expected validation to fail');
		}
		expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: ['PenaltyIds', 0] })]));
	}
});
