export interface ValidationErrorDetail {
	row: number;
	column?: string;
	field: string;
	message: string;
	value?: any;
}

export interface ValidationResult {
	isValid: boolean;
	errors: ValidationErrorDetail[];
}
