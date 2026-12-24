type PenaltyOptions = {
	id: string;
	referenceNo: string;
	penaltyType?: 'FPN' | 'CDN' | 'IM';
	regNo?: string;
	penaltyAmount?: number;
};

const createPenalty = ({
	id,
	referenceNo,
	penaltyType = 'FPN',
	regNo = 'TEST123',
	penaltyAmount = 10,
}: PenaltyOptions) => ({
	ID: id,
	Offset: 1700000000,
	Hash: 'TESTHASH001',
	Value: {
		siteCode: 1,
		penaltyAmount,
		placeWhereIssued: 'Test Location',
		vehicleDetails: { regNo },
		officerName: 'Test Officer',
		paymentToken: 'TESTTOKEN001',
		officerID: 'TEST_OFFICER_001',
		nonEndorsableOffence: [],
		dateTime: 1700000000,
		penaltyType,
		inPenaltyGroup: true,
		referenceNo,
		paymentStatus: 'UNPAID',
	},
	Enabled: true,
});

export function createMockPenaltyGroupSubmission() {
	return {
		Offset: 1700000000,
		Penalties: [
			createPenalty({ id: '111111111111_FPN', referenceNo: '111111111111', penaltyAmount: 10 }),
			createPenalty({ id: '222222222222_FPN', referenceNo: '222222222222', regNo: 'TEST456', penaltyAmount: 20 }),
			createPenalty({ id: '3333333333333_FPN', referenceNo: '3333333333333', penaltyAmount: 50 }),
			createPenalty({
				id: '1111111000001_IM',
				referenceNo: '111111-1-1-IM',
				penaltyType: 'IM',
			}),
		],
		Location: 'Test Location',
		SiteCode: 1,
		Timestamp: 1700000000,
		VehicleRegistration: 'TEST123TEST456',
	};
}
