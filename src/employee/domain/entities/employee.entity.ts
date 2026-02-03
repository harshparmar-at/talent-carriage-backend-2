export interface EmployeeProps {
	id: string;
	organizationId: string;
	code: string;
	name: string;
	department?: string | null;
	phoneNumber?: string | null;
	dateOfJoining: Date;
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
	organization: {
		name: string;
	};
}

export class Employee {
	private props: EmployeeProps;

	constructor(props: EmployeeProps) {
		this.props = props;
	}

	get id() {
		return this.props.id;
	}

	get organizationId() {
		return this.props.organizationId;
	}

	get code() {
		return this.props.code;
	}

	get name() {
		return this.props.name;
	}

	get department() {
		return this.props.department;
	}

	get phoneNumber() {
		return this.props.phoneNumber;
	}

	get dateOfJoining() {
		return this.props.dateOfJoining;
	}

	get dateOfLeaving() {
		return this.props.dateOfLeaving;
	}

	get manager() {
		return this.props.manager;
	}

	get employeeShift() {
		return this.props.employeeShift;
	}

	get organization() {
		return this.props.organization;
	}
}
