export class ValidationError extends Error {
	readonly code: string;

	constructor(message: string, code: string = 'VALIDATION_ERROR') {
		super(message);
		this.name = 'ValidationError';
		this.code = code;
	}
}

export class AuthenticationError extends Error {
	readonly code: string;

	constructor(message: string = 'Authentication failed', code: string = 'AUTHENTICATION_FAILED') {
		super(message);
		this.name = 'AuthenticationError';
		this.code = code;
	}
}
