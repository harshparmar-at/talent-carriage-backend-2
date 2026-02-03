import { UseCase } from '@/shared/domain/use-case';
import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetSwipeRecordsRequest, GetSwipeRecordsResponse } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records-types';
import { SwipeReportRepository } from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { GetSwipeRecordsError } from '@/attendance/domain/error/attendance.error';
import {
	InvalidOrganizationIdError,
	OrganizationNotFoundError
} from '@/organization/domain/error/organization.error';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';

export class GetSwipeRecordsUseCase implements UseCase<GetSwipeRecordsRequest, GetSwipeRecordsResponse> {
	constructor(
		private readonly swipeReportRepository: SwipeReportRepository,
		private readonly organizationRepository: OrganizationRepository
	) {}

	async execute(request: GetSwipeRecordsRequest): Promise<GetSwipeRecordsResponse> {
		try {
			if (!request.organizationId || request.organizationId.trim() === '') {
				return Result.fail(new ValidationError('Organization ID is required'));
			}

			// Validate UUID format
			const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
			if (!uuidRegex.test(request.organizationId)) {
				return Result.fail(new InvalidOrganizationIdError());
			}

			// Validate Organization existence
			const organization = await this.organizationRepository.findById(request.organizationId);
			if (!organization) {
				return Result.fail(new OrganizationNotFoundError());
			}

			const page = request.page && request.page > 0 ? request.page : 1;
			const limit = request.limit && request.limit > 0 ? request.limit : 25;

			const result = await this.swipeReportRepository.find({
				organizationId: request.organizationId,
				date: request.date,
				page,
				limit
			});

			return Result.ok({
				swipeRecords: result.data,
				total: result.total,
				page,
				limit
			});
		} catch (error) {
			console.error('GetSwipeRecordsUseCase Error:', error);
			if (error instanceof ValidationError) {
				return Result.fail(error);
			}
			return Result.fail(new GetSwipeRecordsError());
		}
	}
}
