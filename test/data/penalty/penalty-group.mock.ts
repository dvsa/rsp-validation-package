import { createMockUnpaidPenalty } from './penalty.mock.ts';

export function createMockPenaltyGroup() {
	return {
		Offset: 1,
		Timestamp: 1,
		Location: 'location',
		SiteCode: 1,
		VehicleRegistration: 'TEST123',
		Penalties: [createMockUnpaidPenalty()],
	};
}
