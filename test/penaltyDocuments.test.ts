import { expect } from '@jest/globals';

import { penaltySchema as penaltyValidation } from '../src/index.ts';
import { createMockPaidPenaltyDocument } from './data/penalty/penalty.mock.ts';

let mockPenaltyDocument: ReturnType<typeof createMockPaidPenaltyDocument>;

const assertInvalidPenaltyDocument = (penaltyDocument: unknown, invalidFieldPath: string) => {
	const result = penaltyValidation.safeParse(penaltyDocument);
	if (result.success) {
		throw new Error('Expected validation to fail');
	}
	expect(result.error.issues.some((issue) => issue.path.map(String).join('.').includes(invalidFieldPath))).toBe(true);
};

describe('penaltyValidation', () => {
	beforeEach(() => {
		mockPenaltyDocument = createMockPaidPenaltyDocument();
	});

	describe('when a valid document is passed for validation', () => {
		it('should return valid set to true', () => {
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			expect(penaltyValidationResult.success).toBe(true);
		});
	});

	describe('when an empty object is passed for validation', () => {
		const emptyPenaltyDocument = {};
		it('should return a fail with message', () => {
			assertInvalidPenaltyDocument(emptyPenaltyDocument, 'ID');
		});
	});

	describe('when ID is missing', () => {
		it('should return a fail with message', () => {
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, ID: undefined }, 'ID');
		});
	});

	describe('when Value contains an unexpected ID', () => {
		it('should return a fail with message', () => {
			const result = penaltyValidation.safeParse({
				...mockPenaltyDocument,
				Value: { ...mockPenaltyDocument.Value, ID: '56789012387612-FPN' },
			});
			if (result.success) {
				throw new Error('Expected validation to fail');
			}
			expect(result.error.issues).toEqual(
				expect.arrayContaining([expect.objectContaining({ path: ['Value'], keys: ['ID'] })])
			);
		});
	});

	describe('when Origin is valid', () => {
		it('should return valid set to true', () => {
			const { success } = penaltyValidation.safeParse({ ...mockPenaltyDocument, Origin: 'APP' });
			expect(success).toBe(true);
		});
	});

	describe('when Origin is invalid', () => {
		it('should return a fail with message', () => {
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Origin: 'APP1' }, 'Origin');
		});
	});

	describe('when Hash is missing', () => {
		it('should return a fail with message', () => {
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Hash: undefined }, 'Hash');
		});
	});

	describe('when Hash is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Hash = '.invalid.';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Hash');
		});
	});

	describe('when penaltyType not FPN, CDN or IM', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.penaltyType = 'XCV';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.penaltyType');
		});
	});

	describe('when paymentToken is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, paymentToken: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.paymentToken');
		});
	});

	describe('when paymentToken is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.paymentToken = '<invalid />';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.paymentToken');
		});
	});

	describe('when referenceNo is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, referenceNo: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.referenceNo');
		});
	});

	describe('when referenceNo is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.referenceNo = '<invalid/>';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.referenceNo');
		});
	});

	describe('when vehicleDetails is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, vehicleDetails: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.vehicleDetails');
		});
	});
	describe('when penaltyAmount is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, penaltyAmount: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.penaltyAmount');
		});
	});
	describe('when penaltyAmount is <10', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.penaltyAmount = 9;
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.penaltyAmount');
		});
	});
	describe('when penaltyAmount is >9999', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.penaltyAmount = 10000;
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.penaltyAmount');
		});
	});
	describe('when officerName is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, officerName: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.officerName');
		});
	});
	describe('when officerID is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, officerID: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.officerID');
		});
	});

	describe('when officerID is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.officerID = 'inva/id';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.officerID');
		});
	});

	describe('when dateTime is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, dateTime: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.dateTime');
		});
	});
	describe('when siteCode is missing', () => {
		it('should return a fail with message', () => {
			const Value = { ...mockPenaltyDocument.Value, siteCode: undefined };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.siteCode');
		});
	});
	describe('when regNo is missing', () => {
		it('should return a fail with message', () => {
			const vehicleDetails = { ...mockPenaltyDocument.Value.vehicleDetails, regNo: undefined };
			const Value = { ...mockPenaltyDocument.Value, vehicleDetails };
			assertInvalidPenaltyDocument({ ...mockPenaltyDocument, Value }, 'Value.vehicleDetails.regNo');
		});
	});
	describe('when regNo is greater than 21 characters', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.vehicleDetails.regNo = 'ABC123DEF45ABC123DEF45';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.vehicleDetails.regNo');
		});
	});
	describe('when regNo contains special characters', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.vehicleDetails.regNo = 'ABC123!';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.vehicleDetails.regNo');
		});
	});
	describe('when VehicleRegistration is missing', () => {
		it('should return valid set to true', () => {
			const { success } = penaltyValidation.safeParse({ ...mockPenaltyDocument, VehicleRegistration: undefined });
			expect(success).toBe(true);
		});
	});
	describe('when VehicleRegistration is greater than 21 characters', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.VehicleRegistration = 'ABC123DEF45ABC123DEF45';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'VehicleRegistration');
		});
	});
	describe('when VehicleRegistration contains special characters', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.VehicleRegistration = 'ABC123!';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'VehicleRegistration');
		});
	});

	describe('when type not IM and  ID does not match referenceNo and penaltyType', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.ID = '1514563246555_FPN';
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			if (penaltyValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(penaltyValidationResult.error.issues[0].message).toBe('ID does not match referenceNo and penaltyType');
		});
	});

	describe('when type is  IM and  ID does not match referenceNo and penaltyType', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.ID = '0000121000012_IM';
			mockPenaltyDocument.Value.referenceNo = '13-1-12-IM';
			mockPenaltyDocument.Value.penaltyType = 'IM';
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			if (penaltyValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(penaltyValidationResult.error.issues[0].message).toBe('ID does not match referenceNo and penaltyType');
		});
	});

	describe('when ID is too long', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.ID = '25145632465558_FPN';
			mockPenaltyDocument.Value.referenceNo = '25145632465558';
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			if (penaltyValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(penaltyValidationResult.error.issues).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ path: ['Value', 'referenceNo'], message: 'ReferenceNo is too long' }),
				])
			);
		});
	});

	describe('when type is IM and referenceNo not in correct format', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.ID = '0000121000012_IM';
			mockPenaltyDocument.Value.referenceNo = '121-12-IM';
			mockPenaltyDocument.Value.penaltyType = 'IM';
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			if (penaltyValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(penaltyValidationResult.error.issues[0].message).toBe('ReferenceNo should be 999999-9-999999-IM format');
		});
	});
	describe('when type is IM, format is ok but invalid middle segment', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.ID = '0000121000012_IM';
			mockPenaltyDocument.Value.referenceNo = '000012-3-000012-IM';
			mockPenaltyDocument.Value.penaltyType = 'IM';
			const penaltyValidationResult = penaltyValidation.safeParse(mockPenaltyDocument);
			if (penaltyValidationResult.success) {
				throw new Error('Expected validation to fail');
			}
			expect(penaltyValidationResult.error.issues[0].message).toBe('Invalid reference No');
		});
	});

	describe('when payment status is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.paymentStatus = 'PAYED';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.paymentStatus');
		});
	});

	describe('when payment auth code is invalid', () => {
		it('should return a fail with message', () => {
			mockPenaltyDocument.Value.paymentAuthCode = '>123<';
			assertInvalidPenaltyDocument(mockPenaltyDocument, 'Value.paymentAuthCode');
		});
	});

	describe('when paymentStartTime is valid', () => {
		it('should pass validation', () => {
			const Value = { ...mockPenaltyDocument.Value, paymentStartTime: 1559572341.039 };
			const penaltyValidationResult = penaltyValidation.safeParse({ ...mockPenaltyDocument, Value });
			expect(penaltyValidationResult.success).toBe(true);
		});
	});
});
