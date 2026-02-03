export class GetOrganizationsError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to get organizations',
		code: string = 'GET_ORGANIZATIONS_FAILED'
	) {
		super(message);
		this.name = 'GetOrganizationsError';
		this.code = code;
	}
}

export class InvalidOrganizationIdError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Invalid Organization ID format. Please provide a valid UUID.',
		code: string = 'INVALID_ORGANIZATION_ID'
	) {
		super(message);
		this.name = 'InvalidOrganizationIdError';
		this.code = code;
	}
}

export class OrganizationNotFoundError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Organization not found. Please provide a valid organization ID.',
		code: string = 'ORGANIZATION_NOT_FOUND'
	) {
		super(message);
		this.name = 'OrganizationNotFoundError';
		this.code = code;
	}
}
