import {
	SwipeReportRepository,
	UnprocessedSwipeRecord
} from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { SwipeReport, SwipeReportProps } from '@/attendance/domain/entities/swipe-report.entity';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { SwipeReportMapper } from '@/attendance/infrastructure/mappers/swipe-report.mapper';

export class PrismaSwipeReportRepository implements SwipeReportRepository {
	async findUnprocessed(): Promise<UnprocessedSwipeRecord[]> {
		const unprocessedSwipeRecords = await prisma.swipeReport.findMany({
			where: {
				isAttendanceProcessed: false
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
				organization: true
			}
		});

		return unprocessedSwipeRecords.map((prismaImport) => {
			const swipeReport = SwipeReportMapper.toDomain(prismaImport);
			const shiftData = prismaImport.employee.employeeShift?.shift;

			return {
				swipeReport,
				shiftConfig: {
					isLateRuleApplicable: shiftData?.isLateRuleApplicable ?? false,
					isEarlyRuleApplicable: shiftData?.isEarlyRuleApplicable ?? false,
					halfDayHours: shiftData!.halfDayHours,
					fullDayHours: shiftData!.fullDayHours
				},
				organizationId: prismaImport.organizationId
			};
		});
	}


	
	async find(criteria: {
		organizationId: string;
		date?: Date;
		page: number;
		limit: number;
	}): Promise<{ data: SwipeReport[]; total: number }> {
		const { organizationId, date, page, limit } = criteria;
		const where: any = {
			organizationId
		};

		if (date) {
			const startOfDay = new Date(date);
			startOfDay.setUTCHours(0, 0, 0, 0);
			const endOfDay = new Date(date);
			endOfDay.setUTCHours(23, 59, 59, 999);

			where.workDate = {
				gte: startOfDay,
				lte: endOfDay
			};
		}

		const [messages, total] = await Promise.all([
			prisma.swipeReport.findMany({
				where,
				orderBy: {
					workDate: 'desc'
				},
				skip: (page - 1) * limit,
				take: limit,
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
					organization: true
				}
			}),
			prisma.swipeReport.count({ where })
		]);

		return {
			data: messages.map(SwipeReportMapper.toDomain),
			total
		};
	}

	async markProcessed(ids: string[]): Promise<void> {
		await prisma.swipeReport.updateMany({
			where: {
				id: {
					in: ids
				}
			},
			data: {
				isAttendanceProcessed: true
			}
		});

		return;
	}

	async findExisting(employeeIds: string[], workDates: Date[]): Promise<SwipeReport[]> {
		if (employeeIds.length === 0) return [];

		const criteria = employeeIds.map((employeeId, index) => ({
			employeeId,
			workDate: workDates[index]
		}));

		const existingRecords = await prisma.swipeReport.findMany({
			where: {
				OR: criteria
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
				organization: true
			}
		});

		return existingRecords.map((r) => SwipeReportMapper.toDomain(r));
	}

	async saveBulk(reports: SwipeReport[]): Promise<void> {
		if (reports.length === 0) return;

		const data = reports.map((r) => SwipeReportMapper.toPersistence(r));

		await prisma.swipeReport.createMany({
			data,
			skipDuplicates: true
		});
	}

	async updateBulk(ids: string[], data: Partial<SwipeReportProps>[]): Promise<void> {
		if (ids.length === 0) return;

		// Construct the VALUES part of the query
		// Format: ('id', 'status', 'is_attendance_processed', 'in_time', 'out_time')
		const values = ids
			.map((id, index) => {
				const d = data[index];
				const inTimeVal = d.inTime ? `'${d.inTime.toISOString()}'::timestamp` : 'NULL';
				const outTimeVal = d.outTime ? `'${d.outTime.toISOString()}'::timestamp` : 'NULL';
				const statusVal = d.status ? `'${d.status}'` : 'NULL';
				const isProcessedVal =
					d.isAttendanceProcessed !== undefined ? d.isAttendanceProcessed : false;

				return `('${id}', ${statusVal}::"AttendanceStatus", ${isProcessedVal}, ${inTimeVal}, ${outTimeVal})`;
			})
			.join(', ');

		const query = `
			UPDATE "swipe_reports" AS s
			SET
				"status" = v.status,
				"is_attendance_processed" = v.is_attendance_processed,
				"in_time" = v.in_time,
				"out_time" = v.out_time,
				"updated_at" = NOW()
			FROM (VALUES ${values}) AS v(id, status, is_attendance_processed, in_time, out_time)
			WHERE s.id = v.id::uuid
		`;

		await prisma.$executeRawUnsafe(query);
	}
}
