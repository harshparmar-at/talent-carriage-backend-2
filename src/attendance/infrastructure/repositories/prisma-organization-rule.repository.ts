import { OrganizationRuleRepository, OrganizationRuleResult } from '@/attendance/domain/interface/repositories/organization-rule.repository';
import { prisma } from '@/shared/infrastructure/database/prisma-client';

import { OrganizationRuleMapper } from '../mappers/organization-rule.mapper';

export class PrismaOrganizationRuleRepository implements OrganizationRuleRepository {
	async findEffectiveRulesByOrganizationId(organizationId: string): Promise<OrganizationRuleResult[]> {
		const organizationRules = await prisma.organizationRule.findMany({
			where: {
				organizationId: organizationId,
				isActive: true,
				rule: {
					isActive: true
				}
			},
			include: {
				rule: true
			}
		});

		return organizationRules.map(orgRule => OrganizationRuleMapper.toDomain(orgRule));
	}
}
