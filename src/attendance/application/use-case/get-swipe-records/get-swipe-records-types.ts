import { GetSwipeRecordsError } from '@/attendance/domain/error/attendance.error';
import {
	InvalidOrganizationIdError,
	OrganizationNotFoundError
} from '@/organization/domain/error/organization.error';
import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';

export interface GetSwipeRecordsRequest {
	organizationId: string;
	date?: Date;
	page?: number;
	limit?: number;
}

export interface GetSwipeRecordsResponseResult {
	swipeRecords: SwipeReport[];
	total: number;
	page: number;
	limit: number;
}

export type GetSwipeRecordsResponse = Result<
	GetSwipeRecordsResponseResult,
	GetSwipeRecordsError | ValidationError | InvalidOrganizationIdError | OrganizationNotFoundError | string
>;
