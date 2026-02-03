import { ValidationResult } from '@/attendance/domain/interface/types/validation-error.types';

export interface AttendanceValidationService {
	validateExcel(buffer: Buffer): Promise<ValidationResult>;
}
