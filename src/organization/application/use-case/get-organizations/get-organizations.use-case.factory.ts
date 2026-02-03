import { GetOrganizationsUseCase } from './get-organizations.use-case';
import { PrismaOrganizationRepository } from '@/organization/infrastructure/repositories/prisma-organization.repository';

export class GetOrganizationsUseCaseFactory {
	create() {
		const organizationRepository = new PrismaOrganizationRepository();

		return new GetOrganizationsUseCase(organizationRepository);
	}
}
