import { SwipeReportRepository } from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { AttendanceMappingRepository } from '@/attendance/domain/interface/repositories/attendance-mapping.repository';
import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { ProcessAttendanceResponse } from './process-attendance-types';
import { UseCase } from '@/shared/domain/use-case';
import { ProcessAttendanceError } from '@/attendance/domain/error/attendance.error';
import { AttendanceLog } from '@/attendance/domain/entities/attendance-log.entity';
import { Attendance } from '@/attendance/domain/entities/attendance.entity';
import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceMapping } from '@/attendance/domain/interface/types';
import { KvgAttendanceRuleEngineService } from '@/attendance/domain/services/kvg-attendance-rule-engine.service';
import { OrganizationRuleRepository } from '@/attendance/domain/interface/repositories/organization-rule.repository';

export class ProcessAttendanceUseCase implements UseCase<ProcessAttendanceResponse> {
	constructor(
		private readonly attendanceRepository: AttendanceRepository,
		private readonly organizationRuleRepository: OrganizationRuleRepository,
		private readonly attendanceLogRepository: AttendanceLogRepository,
		private readonly swipeRecordRepository: SwipeReportRepository,
		private readonly attendanceMappingRepository: AttendanceMappingRepository,
		private readonly attendanceRuleEngineService: KvgAttendanceRuleEngineService
	) {}

	async execute(): Promise<ProcessAttendanceResponse> {
		try {
			const unprocessedSwipeRecords = await this.swipeRecordRepository.findUnprocessed();

			if (!unprocessedSwipeRecords?.length) {
				return Result.ok([]);
			}

			// extract criteria for finding existing records
			const criteria = unprocessedSwipeRecords.map((r) => ({
				employeeId: r.swipeReport.employeeId,
				workDate: r.swipeReport.workDate
			}));

			const existingAttendances =
				await this.attendanceRepository.findExistingAttendances(criteria);

			const attendanceMap = new Map<string, Attendance>();
			existingAttendances.forEach((a) => {
				const key = `${a.employeeId}_${a.workDate.getTime()}`;
				attendanceMap.set(key, a);
			});

			const organizationIds = [
				...new Set(unprocessedSwipeRecords.map((r) => r.organizationId))
			];
			const organizationRulesMap = await this.fetchRulesForOrganizations(organizationIds);

			const attendanceToCreate: Attendance[] = [];
			const attendanceToUpdate: Attendance[] = [];
			const attendanceLogs: AttendanceLog[] = [];
			const attendanceMappings: AttendanceMapping[] = [];
			const attendanceToMarkProcessed: string[] = [];
			const allProcessedAttendances: Attendance[] = [];

			for (const record of unprocessedSwipeRecords) {
				const { swipeReport, shiftConfig, organizationId } = record;

				const attendanceData = this.mapToAttendanceData(swipeReport);
				const rules = organizationRulesMap.get(organizationId) || [];

				const expectedStatus = this.attendanceRuleEngineService.processAttendance(
					attendanceData,
					rules,
					shiftConfig
				);

				const key = `${swipeReport.employeeId}_${swipeReport.workDate.getTime()}`;
				const existingAttendance = attendanceMap.get(key);

				let attendanceRecord: Attendance;

				if (existingAttendance) {
					// Update existing record using the calculated expectedStatus
					existingAttendance.updateFromSwipeReport(
						swipeReport.inTime,
						swipeReport.outTime,
						swipeReport.status,
						expectedStatus,
						swipeReport.attendanceType
					);
					attendanceRecord = existingAttendance;
					attendanceToUpdate.push(attendanceRecord);
				} else {
					attendanceRecord = this.createAttendanceEntity(swipeReport, expectedStatus);
					attendanceToCreate.push(attendanceRecord);
					const attendanceMapping = {
						swipeReportId: swipeReport.id,
						attendanceId: attendanceRecord.id
					};
					attendanceMappings.push(attendanceMapping);
				}

				allProcessedAttendances.push(attendanceRecord);

				const attendanceLog = this.createAttendanceLog(attendanceRecord);
				attendanceLogs.push(attendanceLog);
				attendanceToMarkProcessed.push(swipeReport.id);
			}

			// Save new records
			if (attendanceToCreate.length > 0) {
				await this.attendanceRepository.bulkSave(attendanceToCreate);
			}

			// Update existing records
			if (attendanceToUpdate.length > 0) {
				await this.attendanceRepository.bulkUpdate(attendanceToUpdate);
			}

			await this.attendanceLogRepository.bulkSave(attendanceLogs);
			await this.attendanceMappingRepository.bulkSave(attendanceMappings);

			await this.swipeRecordRepository.markProcessed(attendanceToMarkProcessed);

			return Result.ok(allProcessedAttendances);
		} catch (error) {
			if (error instanceof ValidationError) {
				return Result.fail(error);
			}
			return Result.fail(new ProcessAttendanceError());
		}
	}

	private async fetchRulesForOrganizations(organizationIds: string[]) {
		const rulesMap = new Map();
		await Promise.all(
			organizationIds.map(async (orgId) => {
				const rules =
					await this.organizationRuleRepository.findEffectiveRulesByOrganizationId(orgId);
				rulesMap.set(orgId, rules);
			})
		);
		return rulesMap;
	}

	private mapToAttendanceData(swipeReport: SwipeReport) {
		return {
			shiftStart: swipeReport.shiftStart,
			shiftEnd: swipeReport.shiftEnd,
			inTime: swipeReport.inTime,
			outTime: swipeReport.outTime,
			status: swipeReport.status,
			attendanceType: swipeReport.attendanceType,
			timeSpent: swipeReport.timeSpent
		};
	}

	private createAttendanceEntity(
		swipeRecord: SwipeReport,
		expectedStatus: any // Import AttendanceStatus type properly if needed or let inference work
	): Attendance {
		const attendanceRecord = Attendance.create({
			employeeId: swipeRecord.employeeId,
			employeeName: swipeRecord.employeeName,
			organizationId: swipeRecord.organizationId,
			organizationName: swipeRecord.organizationName,
			managerId: swipeRecord.managerId,
			managerName: swipeRecord.managerName,
			managerPhoneNumber: swipeRecord.managerPhoneNumber,
			workDate: swipeRecord.workDate,
			shiftType: swipeRecord.shiftType,
			shiftStart: swipeRecord.shiftStart,
			shiftEnd: swipeRecord.shiftEnd,
			lateGrace: swipeRecord.lateGrace,
			earlyGrace: swipeRecord.earlyGrace,
			inTime: swipeRecord.inTime,
			outTime: swipeRecord.outTime,
			importStatus: swipeRecord.status,
			expectedStatus: expectedStatus, // Pass the calculated status
			timeSpent: swipeRecord.timeSpent,
			attendanceType: swipeRecord.attendanceType,
			updatedBy: null
		});

		return attendanceRecord;
	}

	private createAttendanceLog(attendanceRecord: Attendance): AttendanceLog {
		const attendanceLog = AttendanceLog.create({
			attendanceId: attendanceRecord.id,
			employeeId: attendanceRecord.employeeId,
			employeeName: attendanceRecord.employeeName,
			organizationId: attendanceRecord.organizationId,
			organizationName: attendanceRecord.organizationName,
			managerId: attendanceRecord.managerId,
			managerName: attendanceRecord.managerName,
			managerPhoneNumber: attendanceRecord.managerPhoneNumber,
			workDate: attendanceRecord.workDate,
			shiftType: attendanceRecord.shiftType,
			shiftStart: attendanceRecord.shiftStart,
			shiftEnd: attendanceRecord.shiftEnd,
			lateGrace: attendanceRecord.lateGrace,
			earlyGrace: attendanceRecord.earlyGrace,
			leaveRequestStatus: attendanceRecord.leaveRequestStatus,
			inTime: attendanceRecord.inTime,
			outTime: attendanceRecord.outTime,
			importStatus: attendanceRecord.importStatus,
			status: attendanceRecord.status,
			expectedStatus: attendanceRecord.expectedStatus,
			isDiscrepancy: attendanceRecord.isDiscrepancy,
			isManagerActionTaken: attendanceRecord.isManagerActionTaken,
			createdAt: attendanceRecord.createdAt,
			updatedAt: attendanceRecord.updatedAt,
			deletedAt: attendanceRecord.deletedAt,
			updatedBy: attendanceRecord.updatedBy,
			timeSpent: attendanceRecord.timeSpent,
			attendanceType: attendanceRecord.attendanceType
		});

		return attendanceLog;
	}
}
