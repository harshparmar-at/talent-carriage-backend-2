import { GetManagersUseCase } from './get-managers.use-case';
import { EmployeeRepository } from '@/employee/domain/interface/repositories/employee.repository';
import { EmployeeBuilder } from '@/employee/__test__/builders/employee.builder';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { OrganizationNotFoundError } from '@/organization/domain/error/organization.error';
import { GetManagersError } from '@/employee/domain/error/employee.error';

describe('GetManagersUseCase', () => {
	let employeeRepository: jest.Mocked<EmployeeRepository>;
	let organizationRepository: jest.Mocked<OrganizationRepository>;
	let getManagersUseCase: GetManagersUseCase;

	beforeEach(() => {
		employeeRepository = {
			findAllManagers: jest.fn(),
			findByOrganizationId: jest.fn()
		};

		organizationRepository = {
			findById: jest.fn(),
			findAll: jest.fn()
		};

		getManagersUseCase = new GetManagersUseCase(
			employeeRepository,
			organizationRepository
		);
	});

	describe('Successful retrieval', () => {
		it('should return managers and total count when found', async () => {
			const organizationId = 'org-123';
			const managersData = [
				new EmployeeBuilder()
					.withId('mgr-1')
					.withOrganizationId(organizationId)
					.withCode('M001')
					.withName('Alice Manager')
					.withOrganization({ name: 'Acme Corp' })
					.build(),
				new EmployeeBuilder()
					.withId('mgr-2')
					.withOrganizationId(organizationId)
					.withCode('M002')
					.withName('Bob Manager')
					.withOrganization({ name: 'Acme Corp' })
					.build()
			];

			organizationRepository.findById.mockResolvedValue({
				id: organizationId
			} as any);
			employeeRepository.findAllManagers.mockResolvedValue(managersData);

			const result = await getManagersUseCase.execute({ organizationId });

			expect(result.isSuccess).toBe(true);
			const { managers, total } = result.getValue();
			expect(managers).toHaveLength(2);
			expect(total).toBe(2);
			expect(managers[0].id).toBe('mgr-1');
			expect(managers[1].name).toBe('Bob Manager');
			expect(organizationRepository.findById).toHaveBeenCalledWith(
				organizationId
			);
			expect(employeeRepository.findAllManagers).toHaveBeenCalledWith(
				organizationId,
				undefined
			);
		});

		it('should return filtered managers when search parameter is provided', async () => {
			const organizationId = 'org-123';
			const search = 'Alice';
			const managersData = [
				new EmployeeBuilder()
					.withId('mgr-1')
					.withOrganizationId(organizationId)
					.withCode('M001')
					.withName('Alice Manager')
					.withOrganization({ name: 'Acme Corp' })
					.build()
			];

			organizationRepository.findById.mockResolvedValue({
				id: organizationId
			} as any);
			employeeRepository.findAllManagers.mockResolvedValue(managersData);

			const result = await getManagersUseCase.execute({
				organizationId,
				search
			});

			expect(result.isSuccess).toBe(true);
			const { managers, total } = result.getValue();
			expect(managers).toHaveLength(1);
			expect(total).toBe(1);
			expect(managers[0].name).toContain('Alice');
			expect(organizationRepository.findById).toHaveBeenCalledWith(
				organizationId
			);
			expect(employeeRepository.findAllManagers).toHaveBeenCalledWith(
				organizationId,
				search
			);
		});

		it('should return empty list when no managers found', async () => {
			const organizationId = 'org-123';
			organizationRepository.findById.mockResolvedValue({
				id: organizationId
			} as any);
			employeeRepository.findAllManagers.mockResolvedValue([]);

			const result = await getManagersUseCase.execute({ organizationId });

			expect(result.isSuccess).toBe(true);
			const value = result.getValue();
			expect(value.managers).toEqual([]);
			expect(value.total).toBe(0);
		});
	});

	describe('Error handling', () => {
		it('should return OrganizationNotFoundError when organization does not exist', async () => {
			const organizationId = 'invalid-org-id';
			organizationRepository.findById.mockResolvedValue(null);

			const result = await getManagersUseCase.execute({ organizationId });

			expect(result.isFailure).toBe(true);
			expect(result.error()).toBeInstanceOf(OrganizationNotFoundError);
			expect(organizationRepository.findById).toHaveBeenCalledWith(
				organizationId
			);
			expect(employeeRepository.findAllManagers).not.toHaveBeenCalled();
		});

		it('should return GetManagersError when repository throws generic Error', async () => {
			const organizationId = 'org-123';
			organizationRepository.findById.mockResolvedValue({
				id: organizationId
			} as any);
			employeeRepository.findAllManagers.mockRejectedValue(
				new Error('DB Error')
			);

			const result = await getManagersUseCase.execute({ organizationId });

			expect(result.isFailure).toBe(true);
			expect(result.error()).toBeInstanceOf(GetManagersError);
		});
	});
});
