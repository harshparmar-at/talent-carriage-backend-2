import { App } from '@/shared/presentation/http/app';
import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { GetOrganizationsUseCase } from '@/organization/application/use-case/get-organizations/get-organizations.use-case';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import request from 'supertest';
import { OrganizationBuilder } from '@/organization/__test__/builders/organization.builder';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';

describe('GET /api/organizations - Get Organizations Component Test', () => {
	let mockOrganizationRepository: jest.Mocked<OrganizationRepository>;
	let mockGetOrganizationsUseCaseFactory: GetOrganizationsUseCaseFactory;
	let mockProcessAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory;
	let mockGetDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory;
	let mockGetManagersUseCaseFactory: GetManagersUseCaseFactory;
	let app: App;

	beforeEach(() => {
		mockOrganizationRepository = {
			findAll: jest.fn(),
			findById: jest.fn()
		};

		mockGetOrganizationsUseCaseFactory = {
			create: jest.fn(() => {
				return new GetOrganizationsUseCase(mockOrganizationRepository);
			})
		};

		mockProcessAttendanceUseCaseFactory = {
			create: jest.fn()
		};

		mockGetDiscrepancyUseCaseFactory = {
			create: jest.fn()
		};

		mockGetManagersUseCaseFactory = {
			create: jest.fn()
		};

		app = new App({
			processAttendanceUseCaseFactory: mockProcessAttendanceUseCaseFactory,
			getDiscrepancyUseCaseFactory: mockGetDiscrepancyUseCaseFactory,
			getOrganizationsUseCaseFactory: mockGetOrganizationsUseCaseFactory,
			getManagersUseCaseFactory: mockGetManagersUseCaseFactory
		});
	});

	it('should successfully get all organizations', async () => {
		const mockOrganization1 = new OrganizationBuilder()
			.withId('ORG-001')
			.withCode('ORG001')
			.withName('Test Organization 1')
			.build();

		const mockOrganization2 = new OrganizationBuilder()
			.withId('ORG-002')
			.withCode('ORG002')
			.withName('Test Organization 2')
			.build();

		mockOrganizationRepository.findAll.mockResolvedValue([
			mockOrganization1,
			mockOrganization2
		]);

		const response = await request(app.getApp()).get('/api/organizations').expect(200);

		expect(response.body.organizations).toHaveLength(2);
		expect(response.body.organizations[0].id).toBe('ORG-001');
		expect(response.body.organizations[0].code).toBe('ORG001');
		expect(response.body.organizations[0].name).toBe('Test Organization 1');
		expect(response.body.organizations[1].id).toBe('ORG-002');
		expect(response.body.organizations[1].code).toBe('ORG002');
		expect(response.body.organizations[1].name).toBe('Test Organization 2');
		expect(mockOrganizationRepository.findAll).toHaveBeenCalledTimes(1);
		expect(mockOrganizationRepository.findById).not.toHaveBeenCalled();
	});

	it('should successfully get organization by id', async () => {
		const mockOrganization = new OrganizationBuilder()
			.withId('ORG-001')
			.withCode('ORG001')
			.withName('Test Organization')
			.build();

		mockOrganizationRepository.findById.mockResolvedValue(mockOrganization);

		const response = await request(app.getApp())
			.get('/api/organizations')
			.query({ id: 'ORG-001' })
			.expect(200);

		expect(response.body.organizations).toHaveLength(1);
		expect(response.body.organizations[0].id).toBe('ORG-001');
		expect(response.body.organizations[0].code).toBe('ORG001');
		expect(response.body.organizations[0].name).toBe('Test Organization');
		expect(mockOrganizationRepository.findById).toHaveBeenCalledWith('ORG-001');
		expect(mockOrganizationRepository.findAll).not.toHaveBeenCalled();
	});

	it('should return empty array when organization with id not found', async () => {
		mockOrganizationRepository.findById.mockResolvedValue(null);

		const response = await request(app.getApp())
			.get('/api/organizations')
			.query({ id: 'NONEXISTENT' })
			.expect(200);

		expect(response.body.organizations).toEqual([]);
		expect(mockOrganizationRepository.findById).toHaveBeenCalledWith('NONEXISTENT');
		expect(mockOrganizationRepository.findAll).not.toHaveBeenCalled();
	});

	it('should return empty array when no organizations exist', async () => {
		mockOrganizationRepository.findAll.mockResolvedValue([]);

		const response = await request(app.getApp()).get('/api/organizations').expect(200);

		expect(response.body.organizations).toEqual([]);
		expect(mockOrganizationRepository.findAll).toHaveBeenCalledTimes(1);
	});

	it('should return multiple organizations with correct data structure', async () => {
		const mockOrganization1 = new OrganizationBuilder()
			.withId('ORG-001')
			.withCode('ORG001')
			.withName('Alpha Organization')
			.build();

		const mockOrganization2 = new OrganizationBuilder()
			.withId('ORG-002')
			.withCode('ORG002')
			.withName('Beta Organization')
			.build();

		const mockOrganization3 = new OrganizationBuilder()
			.withId('ORG-003')
			.withCode('ORG003')
			.withName('Gamma Organization')
			.build();

		mockOrganizationRepository.findAll.mockResolvedValue([
			mockOrganization1,
			mockOrganization2,
			mockOrganization3
		]);

		const response = await request(app.getApp()).get('/api/organizations').expect(200);

		expect(response.body.organizations).toHaveLength(3);
		expect(response.body.organizations[0].id).toBe('ORG-001');
		expect(response.body.organizations[1].id).toBe('ORG-002');
		expect(response.body.organizations[2].id).toBe('ORG-003');
	});

	it('should handle repository errors gracefully when getting all organizations', async () => {
		mockOrganizationRepository.findAll.mockRejectedValue(
			new Error('Database connection failed')
		);

		const response = await request(app.getApp()).get('/api/organizations').expect(500);

		expect(response.body.message).toBeDefined();
	});

	it('should handle repository errors gracefully when getting organization by id', async () => {
		mockOrganizationRepository.findById.mockRejectedValue(
			new Error('Database connection failed')
		);

		const response = await request(app.getApp())
			.get('/api/organizations')
			.query({ id: 'ORG-001' })
			.expect(500);

		expect(response.body.message).toBeDefined();
	});

	it('should not include createdAt and updatedAt in response', async () => {
		const mockOrganization = new OrganizationBuilder()
			.withId('ORG-001')
			.withCode('ORG001')
			.withName('Test Organization')
			.withCreatedAt(new Date('2025-01-01'))
			.withUpdatedAt(new Date('2025-01-02'))
			.build();

		mockOrganizationRepository.findAll.mockResolvedValue([mockOrganization]);

		const response = await request(app.getApp()).get('/api/organizations').expect(200);

		expect(response.body.organizations[0]).toHaveProperty('id');
		expect(response.body.organizations[0]).toHaveProperty('code');
		expect(response.body.organizations[0]).toHaveProperty('name');
		expect(response.body.organizations[0]).not.toHaveProperty('createdAt');
		expect(response.body.organizations[0]).not.toHaveProperty('updatedAt');
		expect(response.body.organizations[0]).not.toHaveProperty('deletedAt');
	});
});
