import { createPayment, createPaymentLine } from './payment.mock.ts';

export default createPayment('CARD', [createPaymentLine('1', '111111-1-000001-IM', 'Immobilisation', '120.00')]);
