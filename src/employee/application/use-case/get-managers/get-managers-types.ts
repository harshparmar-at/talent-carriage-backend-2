import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { Employee } from '@/employee/domain/entities/employee.entity';
import { GetManagersError } from '@/employee/domain/error/employee.error';
import { InvalidOrganizationIdError, OrganizationNotFoundError } from '@/organization/domain/error/organization.error';

export interface GetManagersRequest {
	organizationId: string;
	search?: string;
}

export type GetManagersResponse = Result<
	{
		managers: Employee[];
		total: number;
	},
	ValidationError | InvalidOrganizationIdError | OrganizationNotFoundError | GetManagersError | Error | string
>;
