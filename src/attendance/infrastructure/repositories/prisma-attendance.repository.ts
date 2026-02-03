import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { Attendance } from '@/attendance/domain/entities/attendance.entity';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { AttendanceMapper } from '../mappers/attendance.mapper';
import { AttendanceStatus } from '@/attendance/domain/interface/types';

export class PrismaAttendanceRepository implements AttendanceRepository {
	async findByEmployeeAndDate(employeeId: string, workDate: Date): Promise<Attendance | null> {
		const prismaAttendance = await prisma.attendance.findFirst({
			where: {
				employeeId,
				workDate,
				deletedAt: null
			},
			include: {
				employee: {
					include: {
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
				},
				organization: true,
				attendanceMappings: {
					include: {
						swipeReport: true
					}
				}
			}
		});

		if (!prismaAttendance) {
			return null;
		}

		return AttendanceMapper.toDomain(prismaAttendance);
	}

	async bulkSave(attendances: Attendance[]): Promise<void> {
		if (attendances.length === 0) {
			return;
		}

		const data = attendances.map((attendance) => AttendanceMapper.toPersistence(attendance));

		await prisma.attendance.createMany({
			data
		});
	}

	async update(attendance: Attendance): Promise<void> {
		await prisma.attendance.update({
			where: {
				id: attendance.id
			},
			data: AttendanceMapper.toPersistenceForUpdate(attendance)
		});
	}

	async findByIds(ids: string[]): Promise<Attendance[]> {
		const prismaAttendances = await prisma.attendance.findMany({
			where: {
				id: {
					in: ids
				},
				deletedAt: null
			},
			include: {
				employee: {
					include: {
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
				},
				organization: true,
				attendanceMappings: {
					include: {
						swipeReport: true
					}
				}
			}
		});

		return prismaAttendances.map((prismaAttendance) => {
			return AttendanceMapper.toDomain(prismaAttendance);
		});
	}

	async findDiscrepancies(
		organizationId: string,
		managerId?: string,
		date?: Date,
		page?: number,
		limit?: number,
		isResolved?: boolean
	): Promise<{ data: Attendance[]; total: number }> {
		const whereClause: any = {
			organizationId,
			isDiscrepancy: true,
			deletedAt: null,
			isManagerActionTaken: isResolved ?? false
		};

		if (managerId) {
			whereClause.employee = {
				manager: {
					managerId: managerId
				}
			};
		}

		if (date) {
			whereClause.workDate = date;
		}

		const take = limit || 25;
		const skip = ((page || 1) - 1) * take;

		const [total, prismaAttendances] = await Promise.all([
			prisma.attendance.count({ where: whereClause }),
			prisma.attendance.findMany({
				where: whereClause,
				orderBy: {
					workDate: 'desc'
				},
				skip,
				take,
				include: {
					employee: {
						include: {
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
					},
					organization: true,
					attendanceMappings: {
						include: {
							swipeReport: true
						}
					}
				}
			})
		]);

		if (!prismaAttendances || prismaAttendances.length === 0) {
			return { data: [], total: 0 };
		}

		const data = prismaAttendances.map((prismaAttendance) => {
			return AttendanceMapper.toDomain(prismaAttendance);
		});

		return { data, total };
	}
	async findExistingAttendances(
		criteria: { employeeId: string; workDate: Date }[]
	): Promise<Attendance[]> {
		if (criteria.length === 0) {
			return [];
		}

		// Prisma doesn't support complex OR conditions perfectly with compound keys in all versions,
		// but standard OR with AND pairs works.
		const whereConditions = criteria.map((c) => ({
			employeeId: c.employeeId,
			workDate: c.workDate,
			deletedAt: null
		}));

		const prismaAttendances = await prisma.attendance.findMany({
			where: {
				OR: whereConditions
			},
			include: {
				employee: {
					include: {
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
				},
				organization: true,
				attendanceMappings: {
					include: {
						swipeReport: true
					}
				}
			}
		});

		return prismaAttendances.map((prismaAttendance) => {
			return AttendanceMapper.toDomain(prismaAttendance);
		});
	}

	async bulkUpdate(attendances: Attendance[]): Promise<void> {
		if (attendances.length === 0) {
			return;
		}

		// Construct the VALUES part of the query
		// Format: ('id', 'status', 'expected_status', is_discrepancy, is_manager_action_taken, 'in_time', 'out_time')
		const values = attendances
			.map((a) => {
				const inTimeVal = a.inTime ? `'${a.inTime.toISOString()}'::timestamp` : 'NULL';
				const outTimeVal = a.outTime ? `'${a.outTime.toISOString()}'::timestamp` : 'NULL';
				const statusVal = a.status ? `'${a.status}'` : 'NULL';
				const updatedByVal = a.updatedBy ? `'${a.updatedBy}'` : 'NULL';

				return `('${a.id}', ${statusVal}::"AttendanceStatus", '${a.expectedStatus}'::"AttendanceStatus", ${a.isDiscrepancy}, ${a.isManagerActionTaken}, ${inTimeVal}, ${outTimeVal}, ${updatedByVal}::uuid)`;
			})
			.join(', ');

		const query = `
			UPDATE "attendance" AS a
			SET
				"status" = v.status,
				"expected_status" = v.expected_status,
				"is_discrepancy" = v.is_discrepancy,
				"is_manager_action_taken" = v.is_manager_action_taken,
				"in_time" = v.in_time,
				"out_time" = v.out_time,
				"updated_by" = v.updated_by,
				"updated_at" = NOW()
			FROM (VALUES ${values}) AS v(id, status, expected_status, is_discrepancy, is_manager_action_taken, in_time, out_time, updated_by)
			WHERE a.id = v.id::uuid
		`;

		await prisma.$executeRawUnsafe(query);
	}
}
