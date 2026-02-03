import { randomUUID } from 'crypto';

export interface OrganizationProps {
	id: string;
	code: string;
	name: string;
	createdAt: Date;
	updatedAt?: Date | null;
	deletedAt?: Date | null;
}

export interface CreateOrganizationProps
	extends Omit<OrganizationProps, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

export class Organization {
	private props: OrganizationProps;

	constructor(props: OrganizationProps) {
		this.props = props;
	}

	static create(props: CreateOrganizationProps) {
		return new Organization({
			...props,
			id: randomUUID(),
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null
		});
	}

	get id() {
		return this.props.id;
	}

	get code() {
		return this.props.code;
	}

	get name() {
		return this.props.name;
	}

	get createdAt() {
		return this.props.createdAt;
	}

	get updatedAt() {
		return this.props.updatedAt;
	}

	get deletedAt() {
		return this.props.deletedAt;
	}
}
