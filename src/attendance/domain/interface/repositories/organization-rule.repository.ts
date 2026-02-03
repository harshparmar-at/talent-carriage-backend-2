import { AttendanceStatus } from '@/attendance/domain/interface/types';

export interface OrganizationRuleResult {
	ruleName: string;
	ruleValue: string;
	isActive: boolean;
}

export interface OrganizationRuleRepository {
	findEffectiveRulesByOrganizationId(organizationId: string): Promise<OrganizationRuleResult[]>;
}
