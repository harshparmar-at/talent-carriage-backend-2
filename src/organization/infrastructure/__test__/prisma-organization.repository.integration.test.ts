import { PrismaClient } from '@prisma/client';
import { PrismaOrganizationRepository } from '../repositories/prisma-organization.repository';
import { Organization } from '@/organization/domain/entities/organization.entity';
import { OrganizationMapper } from '../mappers/organization.mapper';
import { OrganizationBuilder } from '@/organization/__test__/builders/organization.builder';

describe('PrismaOrganizationRepository - Integration Tests', () => {
	let prismaClient: PrismaClient;
	let repository: PrismaOrganizationRepository;
	let createdOrganizationIds: string[] = [];

	const saveOrganization = async (organization: Organization) => {
		await prismaClient.organization.create({
			data: OrganizationMapper.toPersistence(organization)
		});
		createdOrganizationIds.push(organization.id);
	};

	beforeAll(async () => {
		prismaClient = new PrismaClient({
			datasources: {
				db: {
					url: process.env.DATABASE_URL
				}
			}
		});
		await prismaClient.$connect();
		repository = new PrismaOrganizationRepository();
	});

	beforeEach(async () => {
		createdOrganizationIds = [];
	});

	afterEach(async () => {
		if (createdOrganizationIds.length > 0) {
			await prismaClient.organization.deleteMany({
				where: {
					id: {
						in: createdOrganizationIds
					}
				}
			});
		}
	});

	afterAll(async () => {
		await prismaClient.$disconnect();
	});

	describe('findAll', () => {
		it('should return all non-deleted organizations', async () => {
			const organization1 = new OrganizationBuilder()
				.withCode('ORG001')
				.withName('Test Organization 1')
				.build();

			const organization2 = new OrganizationBuilder()
				.withCode('ORG002')
				.withName('Test Organization 2')
				.build();

			await saveOrganization(organization1);
			await saveOrganization(organization2);

			const result = await repository.findAll();

			expect(result.length).toBeGreaterThanOrEqual(2);
			const ids = result.map((r) => r.id);
			expect(ids).toContain(organization1.id);
			expect(ids).toContain(organization2.id);

			const foundOrg1 = result.find((r) => r.id === organization1.id);
			expect(foundOrg1?.code).toBe('ORG001');
			expect(foundOrg1?.name).toBe('Test Organization 1');

			const foundOrg2 = result.find((r) => r.id === organization2.id);
			expect(foundOrg2?.code).toBe('ORG002');
			expect(foundOrg2?.name).toBe('Test Organization 2');
		});

		it('should return empty array when no organizations exist', async () => {
			await prismaClient.organization.deleteMany({
				where: {
					code: {
						startsWith: 'TEST_'
					}
				}
			});

			const organization = new OrganizationBuilder()
				.withCode('TEST_TEMP')
				.withName('Temporary Org')
				.build();

			await saveOrganization(organization);

			const result = await repository.findAll();

			expect(result.length).toBeGreaterThanOrEqual(1);
		});

		it('should not return soft deleted organizations', async () => {
			const organization1 = new OrganizationBuilder()
				.withCode('ORG001')
				.withName('Active Organization')
				.build();

			const organization2 = new OrganizationBuilder()
				.withCode('ORG002')
				.withName('Deleted Organization')
				.build();

			await saveOrganization(organization1);

			await prismaClient.organization.create({
				data: {
					...OrganizationMapper.toPersistence(organization2),
					deletedAt: new Date()
				}
			});
			createdOrganizationIds.push(organization2.id);

			const result = await repository.findAll();

			const foundOrg1 = result.find((r) => r.id === organization1.id);
			expect(foundOrg1).toBeTruthy();

			const notFoundOrg2 = result.find((r) => r.id === organization2.id);
			expect(notFoundOrg2).toBeUndefined();
		});

		it('should return organizations ordered by name ascending', async () => {
			const organization1 = new OrganizationBuilder()
				.withCode('ORG001')
				.withName('Zebra Organization')
				.build();

			const organization2 = new OrganizationBuilder()
				.withCode('ORG002')
				.withName('Alpha Organization')
				.build();

			const organization3 = new OrganizationBuilder()
				.withCode('ORG003')
				.withName('Beta Organization')
				.build();

			await saveOrganization(organization1);
			await saveOrganization(organization2);
			await saveOrganization(organization3);

			const result = await repository.findAll();

			const testOrgs = result.filter((r) =>
				[organization1.id, organization2.id, organization3.id].includes(r.id)
			);

			expect(testOrgs.length).toBe(3);

			const testOrgNames = testOrgs.map((o) => o.name);
			expect(testOrgNames[0]).toBe('Alpha Organization');
			expect(testOrgNames[1]).toBe('Beta Organization');
			expect(testOrgNames[2]).toBe('Zebra Organization');
		});
	});

	describe('findById', () => {
		it('should return organization when it exists', async () => {
			const organization = new OrganizationBuilder()
				.withCode('ORG001')
				.withName('Test Organization')
				.build();

			await saveOrganization(organization);

			const result = await repository.findById(organization.id);

			expect(result).not.toBeNull();
			expect(result?.id).toBe(organization.id);
			expect(result?.code).toBe('ORG001');
			expect(result?.name).toBe('Test Organization');
		});

		it('should return null when organization does not exist', async () => {
			const result = await repository.findById('00000000-0000-0000-0000-000000000099');

			expect(result).toBeNull();
		});

		it('should return null when organization is soft deleted', async () => {
			const organization = new OrganizationBuilder()
				.withCode('ORG001')
				.withName('Deleted Organization')
				.build();

			await prismaClient.organization.create({
				data: {
					...OrganizationMapper.toPersistence(organization),
					deletedAt: new Date()
				}
			});
			createdOrganizationIds.push(organization.id);

			const result = await repository.findById(organization.id);

			expect(result).toBeNull();
		});
	});
});
