import { EmployeeRepository } from '@/employee/domain/interface/repositories/employee.repository';
import { Employee } from '@/employee/domain/entities/employee.entity';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { Prisma } from '@prisma/client';
import { EmployeeMapper } from '@/employee/infrastructure/mappers/employee.mapper';

export class PrismaEmployeeRepository implements EmployeeRepository {
	async findByOrganizationId(organizationId: string): Promise<Employee[]> {
		const prismaEmployees = await prisma.employee.findMany({
			where: { organizationId },
			include: {
				organization: true,
				manager: {
					include: {
						manager: true
					}
				},
				employeeShift: {
					include: {
						shift: true
					}
				}
			}
		});

		return prismaEmployees.map((pe) => EmployeeMapper.toDomain(pe as any));
	}

	async findAllManagers(
		organizationId: string,
		search?: string
	): Promise<Employee[]> {
		const searchPattern = search ? `%${search}%` : null;
		const prefixPattern = search ? `${search}%` : null;

		const searchCondition = searchPattern
			? Prisma.sql`AND e.name ILIKE ${searchPattern}`
			: Prisma.sql``;

		const rankSelection = prefixPattern
			? Prisma.sql`, CASE WHEN e.name ILIKE ${prefixPattern} THEN 0 ELSE 1 END as rank`
			: Prisma.sql``;

		const orderBy = prefixPattern
			? Prisma.sql`ORDER BY rank ASC, e.name ASC`
			: Prisma.sql`ORDER BY e.name ASC`;

		const managers = await prisma.$queryRaw<any[]>`
			SELECT DISTINCT
				e.id,
				e.organization_id,
				e.code,
				e.name,
				e.department,
				e.phone_number,
				e.date_of_joining,
				e.date_of_leaving,
				o.name as organization_name
				${rankSelection}
			FROM employees e
			JOIN organizations o ON e.organization_id = o.id
			JOIN employee_manager em ON e.id = em.manager_id
			WHERE e.organization_id = ${organizationId}::uuid
			${searchCondition}
			${orderBy};
		`;

		return managers.map(
			(m) =>
				new Employee({
					id: m.id,
					organizationId: m.organization_id,
					code: m.code,
					name: m.name,
					department: m.department,
					phoneNumber: m.phone_number,
					dateOfJoining: m.date_of_joining,
					dateOfLeaving: m.date_of_leaving,
					organization: {
						name: m.organization_name
					}
				})
		);
	}
}
