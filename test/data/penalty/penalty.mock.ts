export function createMockUnpaidPenalty() {
	return {
		ID: '111111111111_FPN',
		Hash: 'TESTHASH001',
		Enabled: true,
		Value: {
			penaltyType: 'FPN',
			paymentStatus: 'UNPAID',
			paymentToken: 'TESTTOKEN001',
			referenceNo: '111111111111',
			vehicleDetails: { regNo: 'TEST123' },
			penaltyAmount: 10,
			officerName: 'Test Officer',
			dateTime: 123,
			officerID: 'TEST_OFFICER_001',
			siteCode: 1,
			inPenaltyGroup: true,
		},
	};
}

export function createMockPaidPenaltyDocument() {
	return {
		Enabled: true,
		ID: '222222222222_FPN',
		Offset: 1519310362.891,
		Value: {
			dateTime: 1519257600,
			paymentCodeDateTime: 1519257600,
			siteCode: 5,
			vehicleDetails: {
				regNo: 'TEST123',
			},
			referenceNo: '222222222222',
			nonEndorsableOffence: [],
			penaltyType: 'FPN',
			paymentAuthCode: 'TEST1234',
			paymentToken: 'TESTTOKEN002',
			placeWhereIssued: 'Test Location',
			officerName: 'Test Officer',
			penaltyAmount: 2138,
			paymentDate: 1518480000,
			officerID: 'TEST_OFFICER_002',
			paymentStatus: 'PAID',
			inPenaltyGroup: false,
		},
		Hash: 'TESTHASH002',
		VehicleRegistration: 'TEST123',
	};
}
