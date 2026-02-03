import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { Organization } from '@/organization/domain/entities/organization.entity';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { OrganizationMapper } from '../mappers/organization.mapper';

export class PrismaOrganizationRepository implements OrganizationRepository {
	async findAll(): Promise<Organization[]> {
		const prismaOrganizations = await prisma.organization.findMany({
			where: {
				deletedAt: null
			},
			orderBy: {
				name: 'asc'
			}
		});

		return prismaOrganizations.map((prismaOrg) => OrganizationMapper.toDomain(prismaOrg));
	}

	async findById(id: string): Promise<Organization | null> {
		const prismaOrganization = await prisma.organization.findFirst({
			where: {
				id,
				deletedAt: null
			}
		});

		if (!prismaOrganization) {
			return null;
		}

		return OrganizationMapper.toDomain(prismaOrganization);
	}
}
