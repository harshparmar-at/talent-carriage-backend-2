import { Organization } from '@/organization/domain/entities/organization.entity';
import { GetOrganizationsResponseDto } from '../interfaces/get-organizations-response.dto';

export class GetOrganizationsMapper {
	static toDto(organizations: Organization[]): GetOrganizationsResponseDto[] {
		return organizations.map((organization) => ({
			id: organization.id,
			code: organization.code,
			name: organization.name,
		}));
	}
}
