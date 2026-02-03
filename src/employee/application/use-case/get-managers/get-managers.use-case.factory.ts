import { GetManagersUseCase } from '@/employee/application/use-case/get-managers/get-managers.use-case';
import { PrismaEmployeeRepository } from '@/employee/infrastructure/repositories/prisma-employee.repository';
import { PrismaOrganizationRepository } from '@/organization/infrastructure/repositories/prisma-organization.repository';

export class GetManagersUseCaseFactory {
	create() {
		const employeeRepository = new PrismaEmployeeRepository();
		const organizationRepository = new PrismaOrganizationRepository();

		return new GetManagersUseCase(employeeRepository, organizationRepository);
	}
}
