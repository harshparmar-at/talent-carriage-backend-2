import { GetOrganizationsUseCase } from './get-organizations.use-case';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { Organization } from '@/organization/domain/entities/organization.entity';

describe('GetOrganizationsUseCase', () => {
	let useCase: GetOrganizationsUseCase;
	let mockRepository: jest.Mocked<OrganizationRepository>;

	beforeEach(() => {
		mockRepository = {
			findAll: jest.fn(),
			findById: jest.fn()
		};
		useCase = new GetOrganizationsUseCase(mockRepository);
	});

	describe('execute', () => {
		it('should return organizations when they exist', async () => {
			const mockOrganizations = [
				new Organization({
					id: '1',
					code: 'ORG001',
					name: 'Test Organization',
					createdAt: new Date(),
					updatedAt: null,
					deletedAt: null
				})
			];

			mockRepository.findAll.mockResolvedValue(mockOrganizations);

			const result = await useCase.execute({});

			expect(result.isSuccess).toBe(true);
			expect(result.getValue()).toEqual(mockOrganizations);
			expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
			expect(mockRepository.findById).not.toHaveBeenCalled();
		});

		it('should return single organization when id is provided', async () => {
			const mockOrganization = new Organization({
				id: '1',
				code: 'ORG001',
				name: 'Test Organization',
				createdAt: new Date(),
				updatedAt: null,
				deletedAt: null
			});

			mockRepository.findById.mockResolvedValue(mockOrganization);

			const result = await useCase.execute({ id: '1' });

			expect(result.isSuccess).toBe(true);
			expect(result.getValue()).toEqual([mockOrganization]);
			expect(mockRepository.findById).toHaveBeenCalledWith('1');
			expect(mockRepository.findAll).not.toHaveBeenCalled();
		});

		it('should return empty array when organization with id not found', async () => {
			mockRepository.findById.mockResolvedValue(null);

			const result = await useCase.execute({ id: 'nonexistent' });

			expect(result.isSuccess).toBe(true);
			expect(result.getValue()).toEqual([]);
			expect(mockRepository.findById).toHaveBeenCalledWith('nonexistent');
		});

		it('should return empty array when no organizations exist', async () => {
			mockRepository.findAll.mockResolvedValue([]);

			const result = await useCase.execute({});

			expect(result.isSuccess).toBe(true);
			expect(result.getValue()).toEqual([]);
			expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
		});

		it('should return error when repository throws', async () => {
			mockRepository.findAll.mockRejectedValue(new Error('Database error'));

			const result = await useCase.execute({});

			expect(result.isFailure).toBe(true);
			expect(result.error().name).toBe('GetOrganizationsError');
		});
	});
});
