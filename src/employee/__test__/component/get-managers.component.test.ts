import { App } from '@/shared/presentation/http/app';
import { GetManagersUseCase } from '@/employee/application/use-case/get-managers/get-managers.use-case';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';
import { EmployeeRepository } from '@/employee/domain/interface/repositories/employee.repository';
import request from 'supertest';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { EmployeeBuilder } from '@/employee/__test__/builders/employee.builder';

describe('GET /api/employees/managers - Get Managers Component Test', () => {
	let mockEmployeeRepository: jest.Mocked<EmployeeRepository>;
	let mockGetManagersUseCaseFactory: GetManagersUseCaseFactory;
	let mockOrganizationRepository: jest.Mocked<OrganizationRepository>;
	let app: App;

	beforeEach(() => {
		mockEmployeeRepository = {
			findAllManagers: jest.fn(),
			findByOrganizationId: jest.fn()
		};

		mockOrganizationRepository = {
			findById: jest.fn(),
			findAll: jest.fn()
		};

		mockGetManagersUseCaseFactory = {
			create: jest.fn(() => {
				return new GetManagersUseCase(mockEmployeeRepository, mockOrganizationRepository);
			})
		};

		app = new App({
			processAttendanceUseCaseFactory: {} as any,
			getDiscrepancyUseCaseFactory: {} as any,
			getOrganizationsUseCaseFactory: {} as any,
			getManagersUseCaseFactory: mockGetManagersUseCaseFactory
		});
	});

	it('should successfully get managers for an organization', async () => {
		const organizationId = 'ORG001';
		const managers = [
			new EmployeeBuilder()
				.withId('MGR001')
				.withName('John Manager')
				.withOrganizationId(organizationId)
				.withOrganization({ name: 'Test Org' })
				.build(),
			new EmployeeBuilder()
				.withId('MGR002')
				.withName('Jane Manager')
				.withOrganizationId(organizationId)
				.withOrganization({ name: 'Test Org' })
				.build()
		];

		mockOrganizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		mockEmployeeRepository.findAllManagers.mockResolvedValue(managers);

		const response = await request(app.getApp())
			.get('/api/employees/managers')
			.query({ organizationId })
			.expect(200);

		expect(response.body.managers).toHaveLength(2);
		expect(response.body.total).toBe(2);
		expect(response.body.managers[0].id).toBe('MGR001');
		expect(response.body.managers[1].id).toBe('MGR002');
		expect(mockEmployeeRepository.findAllManagers).toHaveBeenCalledWith(
			organizationId,
			undefined
		);
	});

	it('should filter managers by name when search param provided', async () => {
		const organizationId = 'ORG001';
		const search = 'John';
		const managers = [
			new EmployeeBuilder()
				.withId('MGR001')
				.withName('John Manager')
				.withOrganizationId(organizationId)
				.withOrganization({ name: 'Test Org' })
				.build()
		];

		mockOrganizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		mockEmployeeRepository.findAllManagers.mockResolvedValue(managers);

		const response = await request(app.getApp())
			.get('/api/employees/managers')
			.query({ organizationId, search })
			.expect(200);

		expect(response.body.managers).toHaveLength(1);
		expect(response.body.managers[0].name).toContain('John');
		expect(mockEmployeeRepository.findAllManagers).toHaveBeenCalledWith(
			organizationId,
			search
		);
	});

	it('should return empty list when no managers found', async () => {
		const organizationId = 'ORG001';
		mockOrganizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		mockEmployeeRepository.findAllManagers.mockResolvedValue([]);

		const response = await request(app.getApp())
			.get('/api/employees/managers')
			.query({ organizationId })
			.expect(200);

		expect(response.body.managers).toEqual([]);
		expect(response.body.total).toBe(0);
	});

	it('should handle repository errors gracefully', async () => {
		const organizationId = 'ORG001';
		mockOrganizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		mockEmployeeRepository.findAllManagers.mockRejectedValue(
			new Error('Database error')
		);

		await request(app.getApp())
			.get('/api/employees/managers')
			.query({ organizationId })
			.expect(500);
	});
});
