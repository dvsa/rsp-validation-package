import { z } from 'zod';

export const nonEmptyString = z.string().min(1);

export const alphanumericString = z.string().regex(/^[a-zA-Z0-9]+$/);

export const tokenString = z.string().regex(/^[a-zA-Z0-9_]+$/);

export const penaltyTypeSchema = z.enum(['IM', 'CDN', 'FPN']);

export const penaltyReferenceSchema = z.string().regex(/^[0-9]{12,13}$/);

export function isValidImPenaltyReference(reference: string): boolean {
	const matches = reference.match(/^([0-9]{6})([0-1])([0-9]{6})$/);
	return matches !== null && Number(matches[1]) !== 0 && Number(matches[3]) !== 0;
}

export const paymentStatusSchema = z.enum(['PAID', 'UNPAID']);

export const numberValue = z.number().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER);

export const booleanValue = z.boolean();

export const integerNumber = numberValue.pipe(z.int());

export const nonNegativeIntegerValue = z.int().nonnegative();

export const isoDateValue = z.iso.date();
