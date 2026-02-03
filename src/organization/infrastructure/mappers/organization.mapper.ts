import { Organization } from '@/organization/domain/entities/organization.entity';
import { Organization as PrismaOrganization } from '@prisma/client';

export class OrganizationMapper {
	static toDomain(prismaOrganization: PrismaOrganization): Organization {
		const organizationProps = {
			id: prismaOrganization.id,
			code: prismaOrganization.code,
			name: prismaOrganization.name,
			createdAt: prismaOrganization.createdAt,
			updatedAt: prismaOrganization.updatedAt,
			deletedAt: prismaOrganization.deletedAt
		};

		return new Organization(organizationProps);
	}

	static toPersistence(
		organization: Organization
	): Omit<PrismaOrganization, 'createdAt' | 'updatedAt'> {
		return {
			id: organization.id,
			code: organization.code,
			name: organization.name,
			deletedAt: organization.deletedAt ?? null
		};
	}
}
