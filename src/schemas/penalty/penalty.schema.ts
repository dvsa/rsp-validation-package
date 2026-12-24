import { z } from 'zod';
import {
	alphanumericString,
	booleanValue,
	integerNumber,
	nonEmptyString,
	nonNegativeIntegerValue,
	numberValue,
	paymentStatusSchema,
	penaltyReferenceSchema,
	penaltyTypeSchema,
} from '../common.schema.js';
import { penaltyIdSchema } from './penalty-id.schema.js';

const regNoValidation = z
	.string()
	.max(21)
	.regex(/^[A-Za-z0-9]+$/);

const driverSchema = z.strictObject({
	name: nonEmptyString.optional(),
	address: nonEmptyString.optional(),
	licenceNumber: nonEmptyString.optional(),
});

const vehicleSchema = z.strictObject({
	regNo: regNoValidation,
	make: nonEmptyString.optional(),
	nationality: nonEmptyString.optional(),
});

const trailerSchema = z.strictObject({
	number1: nonEmptyString.optional(),
	number2: nonEmptyString.optional(),
});

const penaltyValueSchema = z.strictObject({
	penaltyType: penaltyTypeSchema,
	paymentStatus: paymentStatusSchema,
	paymentAuthCode: alphanumericString.optional(),
	paymentDate: nonNegativeIntegerValue.optional(),
	paymentToken: alphanumericString,
	referenceNo: z
		.string()
		.regex(/^[0-9-A-Z]*$/)
		.min(8)
		.max(18),
	driverDetails: driverSchema.optional(),
	vehicleDetails: vehicleSchema,
	trailerDetails: trailerSchema.optional(),
	nonEndorsableOffence: z.array(nonEmptyString).optional(),
	penaltyAmount: numberValue.pipe(z.int().min(10).max(9999)),
	paymentDueDate: integerNumber.optional(),
	officerName: nonEmptyString,
	dateTime: integerNumber,
	paymentCodeDateTime: integerNumber.optional(),
	placeWhereIssued: nonEmptyString.optional(),
	officerID: nonEmptyString.regex(/^[a-zA-Z0-9_-]*$/),
	siteCode: integerNumber,
	inPenaltyGroup: booleanValue,
	paymentStartTime: numberValue.optional(),
});

const penaltyBaseSchema = z.strictObject({
	ID: penaltyIdSchema,
	Hash: alphanumericString,
	Enabled: booleanValue,
	Offset: numberValue.optional(),
	Value: penaltyValueSchema,
	Origin: nonEmptyString.regex(/^[A-Z]*$/).optional(),
	VehicleRegistration: regNoValidation.optional(),
});

export const penaltySchema = penaltyBaseSchema.superRefine((request, context) => {
	const penalty = request.Value;

	const { referenceNo, penaltyType } = penalty;
	if (penaltyType !== 'IM') {
		if (request.ID !== `${referenceNo}_${penaltyType}`) {
			context.addIssue({
				code: 'custom',
				path: ['ID'],
				message: 'ID does not match referenceNo and penaltyType',
			});
			return;
		}

		if (referenceNo.length < 12) {
			context.addIssue({
				code: 'custom',
				path: ['Value', 'referenceNo'],
				message: 'ReferenceNo is too short',
			});
			return;
		}

		if (referenceNo.length > 13) {
			context.addIssue({
				code: 'custom',
				path: ['Value', 'referenceNo'],
				message: 'ReferenceNo is too long',
			});
			return;
		}

		if (!penaltyReferenceSchema.safeParse(referenceNo).success) {
			context.addIssue({
				code: 'custom',
				path: ['Value', 'referenceNo'],
				message: 'ReferenceNo must contain only digits',
			});
		}
		return;
	}

	if (!/^[0-9]{1,6}-[0-9]-[0-9]{1,6}-IM$/.test(referenceNo)) {
		context.addIssue({
			code: 'custom',
			path: ['Value', 'referenceNo'],
			message: 'ReferenceNo should be 999999-9-999999-IM format',
		});
		return;
	}

	const referenceMatches = referenceNo.match(/^([0-9]{1,6})-([0-1])-([0-9]{1,6})-IM$/);
	if (!referenceMatches) {
		context.addIssue({
			code: 'custom',
			path: ['Value', 'referenceNo'],
			message: 'Invalid reference No',
		});
		return;
	}

	const referenceInitialSegment = Number(referenceMatches[1]);
	const referenceMiddleSegment = Number(referenceMatches[2]);
	const referenceLastSegment = Number(referenceMatches[3]);
	if (
		referenceInitialSegment === 0 ||
		referenceLastSegment === 0 ||
		(referenceMiddleSegment !== 0 && referenceMiddleSegment !== 1)
	) {
		context.addIssue({
			code: 'custom',
			path: ['Value', 'referenceNo'],
			message: 'Invalid referenceNo',
		});
		return;
	}

	const idMatches = request.ID.match(/^([0-9]{6})([0-1])([0-9]{6})_IM$/);
	if (!idMatches) {
		context.addIssue({ code: 'custom', path: ['ID'], message: 'Invalid ID' });
		return;
	}

	if (
		Number(idMatches[1]) !== referenceInitialSegment ||
		Number(idMatches[2]) !== referenceMiddleSegment ||
		Number(idMatches[3]) !== referenceLastSegment
	) {
		context.addIssue({
			code: 'custom',
			path: ['ID'],
			message: 'ID does not match referenceNo and penaltyType',
		});
	}
});
