export function createMockGroupPaymentRequest() {
	return {
		PaymentCode: 'GROUP123',
		PenaltyType: 'IM',
		PaymentDetail: {
			PaymentMethod: 'CARD',
			PaymentRef: 'TEST-RECEIPT-001',
			PaymentAmount: 80,
			PaymentDate: 1700000000,
		},
		PenaltyIds: ['1111111000001_IM'],
	};
}
