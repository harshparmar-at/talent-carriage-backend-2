export class GetManagersError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to fetch managers',
		code: string = 'GET_MANAGERS_FAILED'
	) {
		super(message);
		this.name = 'GetManagersError';
		this.code = code;
	}
}