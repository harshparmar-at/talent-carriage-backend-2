import { Organization } from '@/organization/domain/entities/organization.entity';

export interface OrganizationRepository {
	findAll(): Promise<Organization[]>;
	findById(id: string): Promise<Organization | null>;
}
