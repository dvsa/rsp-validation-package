export function createMockPayment() {
	return {
		PenaltyReference: '2222222222222',
		PenaltyStatus: 'PAID',
		PenaltyType: 'FPN',
		PaymentDetail: {
			PaymentRef: 'TEST-RECEIPT-001',
			AuthCode: 'TEST1234',
			PaymentAmount: 455,
			PaymentDate: 1519300376667,
			PaymentMethod: 'CASH',
		},
	};
}
