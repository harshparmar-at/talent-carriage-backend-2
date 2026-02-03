import { OrganizationRuleResult } from '@/attendance/domain/interface/repositories/organization-rule.repository';
import { OrganizationRule, Rule } from '@prisma/client';

type OrganizationRuleWithRule = OrganizationRule & {
	rule: Rule;
};

export class OrganizationRuleMapper {
	static toDomain(prismaOrganizationRule: OrganizationRuleWithRule): OrganizationRuleResult {
		return {
			ruleName: prismaOrganizationRule.rule.name,
			ruleValue: prismaOrganizationRule.value,
			isActive: prismaOrganizationRule.isActive
		};
	}
}
