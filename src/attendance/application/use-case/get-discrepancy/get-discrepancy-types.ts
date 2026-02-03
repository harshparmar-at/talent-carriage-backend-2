import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetDiscrepancyError } from '@/attendance/domain/error/attendance.error';
import { Attendance } from '@/attendance/domain/entities/attendance.entity';

export interface GetDiscrepancyRequest {
	organizationId: string;
	managerId?: string;
	date?: Date;
	page?: number;
	limit?: number;
	isResolved?: boolean;
}

export type GetDiscrepancyResponse = Result<
	{
		discrepancies: Attendance[];
		total: number;
		page: number;
		limit: number;
	},
	ValidationError | GetDiscrepancyError
>;
