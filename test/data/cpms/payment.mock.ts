const today = new Date().toISOString().slice(0, 10);

const address = {
	line_1: '1 Test Street',
	line_2: 'Test Building',
	line_3: null,
	line_4: null,
	city: 'Test City',
	postcode: 'ZZ1 1ZZ',
};

type PaymentScope = 'CARD' | 'CNP' | 'CASH' | 'CHEQUE' | 'POSTAL_ORDER';
type ProductDescription = 'Fixed Penalties' | 'Immobilisation' | 'Court Deposits';

type PaymentLine = {
	line_identifier: string;
	amount: string;
	net_amount: string;
	tax_amount: string;
	allocated_amount: string;
	tax_code: 'O';
	tax_rate: '0';
	sales_reference: string;
	product_reference: 'RoadSidePayments';
	product_description: ProductDescription;
	invoice_date: string;
	receiver_reference: string;
	receiver_name: 'DVSA RSP';
	receiver_address: typeof address;
	rule_start_date: string;
	deferment_period: '1';
	sales_person_reference: 'Enforcement' | 'Impounding';
	user_id: string;
};

type Payment = {
	total_amount: string;
	customer_reference: string;
	scope: PaymentScope;
	country_code: 'GB';
	customer_manager_name: string;
	customer_name: 'DVSA RSP';
	customer_address: typeof address;
	payment_data: PaymentLine[];
	redirect_uri?: string;
	slip_number?: string;
	batch_number?: string;
	receipt_date?: string;
	cheque_date?: string;
	cheque_number?: string;
	name_on_cheque?: string;
	postal_order_number?: string;
};

export const createPaymentLine = (
	lineIdentifier: string,
	salesReference: string,
	productDescription: ProductDescription = 'Fixed Penalties',
	amount = '60.00'
): PaymentLine => ({
	line_identifier: lineIdentifier,
	amount,
	net_amount: amount,
	tax_amount: '0.00',
	allocated_amount: amount,
	tax_code: 'O',
	tax_rate: '0',
	sales_reference: salesReference,
	product_reference: 'RoadSidePayments',
	product_description: productDescription,
	invoice_date: today,
	receiver_reference: 'TESTREG123',
	receiver_name: 'DVSA RSP',
	receiver_address: address,
	rule_start_date: today,
	deferment_period: '1',
	sales_person_reference: productDescription === 'Immobilisation' ? 'Impounding' : 'Enforcement',
	user_id: 'test-user-001',
});

const defaultPaymentData = [createPaymentLine('1', '111111111111'), createPaymentLine('2', '222222222222')];

const paymentMethodFields: Record<PaymentScope, Partial<Payment>> = {
	CARD: { redirect_uri: 'https://example.test/payment/receipt' },
	CNP: { redirect_uri: 'https://example.test/payment/receipt' },
	CASH: { slip_number: '1111', batch_number: '2222', receipt_date: today },
	CHEQUE: {
		slip_number: '1111',
		batch_number: '2222',
		receipt_date: today,
		cheque_date: today,
		cheque_number: '333333',
		name_on_cheque: 'Test Cheque Holder',
	},
	POSTAL_ORDER: {
		slip_number: '1111',
		batch_number: '2222',
		receipt_date: today,
		postal_order_number: '444444',
	},
};

export const createPayment = (
	scope: PaymentScope = 'CARD',
	paymentData: PaymentLine[] = defaultPaymentData
): Payment => ({
	total_amount: '120.00',
	customer_reference: 'TEST-PAYMENT-001',
	scope,
	country_code: 'GB',
	customer_manager_name: 'test',
	customer_name: 'DVSA RSP',
	customer_address: address,
	payment_data: paymentData,
	...paymentMethodFields[scope],
});
