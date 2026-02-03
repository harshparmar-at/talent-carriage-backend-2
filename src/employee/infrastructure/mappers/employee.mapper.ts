import { Employee } from '@/employee/domain/entities/employee.entity';
import {
	Employee as PrismaEmployee,
	Organization,
	EmployeeManager,
	EmployeeShift,
	Shift
} from '@prisma/client';

type EmployeeWithRelations = PrismaEmployee & {
	organization: Organization;
	manager:
		| (EmployeeManager & {
				manager: PrismaEmployee;
		  })
		| null;
	employeeShift:
		| (EmployeeShift & {
				shift: Shift;
		  })
		| null;
};

export class EmployeeMapper {
	static toDomain(prismaEmployee: EmployeeWithRelations): Employee {
		return new Employee({
			id: prismaEmployee.id,
			organizationId: prismaEmployee.organizationId,
			code: prismaEmployee.code,
			name: prismaEmployee.name,
			department: prismaEmployee.department,
			phoneNumber: prismaEmployee.phoneNumber,
			dateOfJoining: prismaEmployee.dateOfJoining,
			dateOfLeaving: prismaEmployee.dateOfLeaving,
			organization: {
				name: prismaEmployee.organization.name
			},
			manager: prismaEmployee.manager
				? {
						managerId: prismaEmployee.manager.managerId,
						manager: {
							name: prismaEmployee.manager.manager.name,
							phoneNumber: prismaEmployee.manager.manager.phoneNumber
						}
					}
				: null,
			employeeShift: prismaEmployee.employeeShift
				? {
						shift: {
							name: prismaEmployee.employeeShift.shift.name,
							sessionOneStartTime:
								prismaEmployee.employeeShift.shift.sessionOneStartTime,
							sessionTwoEndTime: prismaEmployee.employeeShift.shift.sessionTwoEndTime
						}
					}
				: null
		});
	}
}
