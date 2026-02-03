import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetOrganizationsRequest, GetOrganizationsResponse } from './get-organizations-types';
import { UseCase } from '@/shared/domain/use-case';
import { GetOrganizationsError } from '@/organization/domain/error/organization.error';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';

export class GetOrganizationsUseCase
	implements UseCase<GetOrganizationsRequest, GetOrganizationsResponse>
{
	constructor(private readonly organizationRepository: OrganizationRepository) {}

	async execute(request: GetOrganizationsRequest): Promise<GetOrganizationsResponse> {
		try {
			if (request.id) {
				const organization = await this.organizationRepository.findById(request.id);

				if (!organization) {
					return Result.ok([]);
				}

				return Result.ok([organization]);
			}

			const organizations = await this.organizationRepository.findAll();

			if (organizations.length === 0) {
				return Result.ok([]);
			}

			return Result.ok(organizations);
		} catch (error) {
			if (error instanceof ValidationError) {
				return Result.fail(error);
			}
			return Result.fail(new GetOrganizationsError());
		}
	}
}
