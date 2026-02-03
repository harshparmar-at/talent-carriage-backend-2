import { Employee, EmployeeProps } from '@/employee/domain/entities/employee.entity';
import { randomUUID } from 'crypto';

interface EmployeeBuilderProps {
	id?: string;
	organizationId?: string;
	code?: string;
	name?: string;
	department?: string | null;
	phoneNumber?: string | null;
	dateOfJoining?: Date;
	dateOfLeaving?: Date | null;
	manager?: {
		managerId: string;
		manager: {
			name: string;
			phoneNumber?: string | null;
		};
	} | null;
	employeeShift?: {
		shift: {
			name: string;
			sessionOneStartTime: Date;
			sessionTwoEndTime: Date;
		};
	} | null;
	organization?: {
		name: string;
	};
}

export class EmployeeBuilder {
	private props: EmployeeBuilderProps = {};

	withId(id: string): EmployeeBuilder {
		this.props.id = id;
		return this;
	}

	withOrganizationId(organizationId: string): EmployeeBuilder {
		this.props.organizationId = organizationId;
		return this;
	}

	withCode(code: string): EmployeeBuilder {
		this.props.code = code;
		return this;
	}

	withName(name: string): EmployeeBuilder {
		this.props.name = name;
		return this;
	}

	withDepartment(department: string | null): EmployeeBuilder {
		this.props.department = department;
		return this;
	}

	withPhoneNumber(phoneNumber: string | null): EmployeeBuilder {
		this.props.phoneNumber = phoneNumber;
		return this;
	}

	withDateOfJoining(dateOfJoining: Date): EmployeeBuilder {
		this.props.dateOfJoining = dateOfJoining;
		return this;
	}

	withDateOfLeaving(dateOfLeaving: Date | null): EmployeeBuilder {
		this.props.dateOfLeaving = dateOfLeaving;
		return this;
	}

	withManager(manager: EmployeeBuilderProps['manager']): EmployeeBuilder {
		this.props.manager = manager;
		return this;
	}

	withEmployeeShift(employeeShift: EmployeeBuilderProps['employeeShift']): EmployeeBuilder {
		this.props.employeeShift = employeeShift;
		return this;
	}

	withOrganization(organization: { name: string }): EmployeeBuilder {
		this.props.organization = organization;
		return this;
	}

	build(): Employee {
		const props: EmployeeProps = {
			id: this.props.id ?? randomUUID(),
			organizationId: this.props.organizationId ?? 'org-default',
			code: this.props.code ?? 'EMP001',
			name: this.props.name ?? 'John Doe',
			department: this.props.department ?? null,
			phoneNumber: this.props.phoneNumber ?? null,
			dateOfJoining: this.props.dateOfJoining ?? new Date(),
			dateOfLeaving: this.props.dateOfLeaving ?? null,
			manager: this.props.manager ?? null,
			employeeShift: this.props.employeeShift ?? null,
			organization: this.props.organization ?? { name: 'Default Org' }
		};

		return new Employee(props);
	}
}
