import { z } from 'zod';
import { isValidImPenaltyReference, penaltyReferenceSchema } from '../common.schema.js';

export const penaltyIdSchema = z.string().refine((id) => {
	const [reference, penaltyType, ...extra] = id.split('_');
	if (extra.length > 0) {
		return false;
	}

	if (penaltyType === 'IM') {
		return isValidImPenaltyReference(reference);
	}

	return (penaltyType === 'FPN' || penaltyType === 'CDN') && penaltyReferenceSchema.safeParse(reference).success;
}, 'Invalid penalty ID');
