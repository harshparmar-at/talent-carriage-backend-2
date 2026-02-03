import { UseCase } from '@/shared/domain/use-case';
import { Result } from '@/shared/domain/result';
import { EmployeeRepository } from '@/employee/domain/interface/repositories/employee.repository';
import { GetManagersRequest, GetManagersResponse } from './get-managers-types';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { OrganizationNotFoundError } from '@/organization/domain/error/organization.error';
import { GetManagersError } from '@/employee/domain/error/employee.error';

export class GetManagersUseCase
	implements UseCase<GetManagersRequest, GetManagersResponse>
{
	constructor(
		private readonly employeeRepository: EmployeeRepository,
		private readonly organizationRepository: OrganizationRepository
	) {}

	async execute(request: GetManagersRequest): Promise<GetManagersResponse> {
		try {
			const organization = await this.organizationRepository.findById(
				request.organizationId
			);

			if (!organization) {
				return Result.fail(new OrganizationNotFoundError());
			}

			const managers = await this.employeeRepository.findAllManagers(
				request.organizationId,
				request.search
			);

			return Result.ok({
				managers,
				total: managers.length
			});
		} catch (error) {
			if (error instanceof OrganizationNotFoundError) {
				return Result.fail(new OrganizationNotFoundError());
			}
			return Result.fail(new GetManagersError());
		}
	}
}
