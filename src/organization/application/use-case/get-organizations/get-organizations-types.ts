import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetOrganizationsError } from '@/organization/domain/error/organization.error';
import { Organization } from '@/organization/domain/entities/organization.entity';

export interface GetOrganizationsRequest {
	id?: string;
}

export type GetOrganizationsResponse = Result<
	Organization[],
	ValidationError | GetOrganizationsError
>;
