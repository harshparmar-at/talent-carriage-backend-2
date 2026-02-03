import { Organization, OrganizationProps } from '@/organization/domain/entities/organization.entity';
import { randomUUID } from 'crypto';

interface OrganizationBuilderState {
	id?: string;
	code?: string;
	name?: string;
	createdAt?: Date;
	updatedAt?: Date | null;
	deletedAt?: Date | null;
}

export class OrganizationBuilder {
	private props: OrganizationBuilderState = {};

	withId(id: string): OrganizationBuilder {
		this.props.id = id;
		return this;
	}

	withCode(code: string): OrganizationBuilder {
		this.props.code = code;
		return this;
	}

	withName(name: string): OrganizationBuilder {
		this.props.name = name;
		return this;
	}

	withCreatedAt(createdAt: Date): OrganizationBuilder {
		this.props.createdAt = createdAt;
		return this;
	}

	withUpdatedAt(updatedAt: Date | null): OrganizationBuilder {
		this.props.updatedAt = updatedAt;
		return this;
	}

	withDeletedAt(deletedAt: Date | null): OrganizationBuilder {
		this.props.deletedAt = deletedAt;
		return this;
	}

	build(): Organization {
		const props: OrganizationProps = {
			id: this.props.id || randomUUID(),
			code: this.props.code || 'ORG001',
			name: this.props.name || 'Test Organization',
			createdAt: this.props.createdAt || new Date(),
			updatedAt: this.props.updatedAt ?? new Date(),
			deletedAt: this.props.deletedAt ?? null
		};

		return new Organization(props);
	}

	create(): Organization {
		const props = {
			code: this.props.code || 'ORG001',
			name: this.props.name || 'Test Organization'
		};

		return Organization.create(props);
	}
}
