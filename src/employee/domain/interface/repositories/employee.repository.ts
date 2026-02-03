import { Employee } from '@/employee/domain/entities/employee.entity';

export interface EmployeeRepository {
	findByOrganizationId(organizationId: string): Promise<Employee[]>;
	findAllManagers(organizationId: string, search?: string): Promise<Employee[]>;
}
