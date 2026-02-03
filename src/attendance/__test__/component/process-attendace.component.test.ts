import { App } from '@/shared/presentation/http/app';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { ProcessAttendanceUseCase } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case';
import { SwipeReportRepository } from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { AttendanceMappingRepository } from '@/attendance/domain/interface/repositories/attendance-mapping.repository';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import request from 'supertest';
import { SwipeReport, SwipeReportProps } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';
import { KvgAttendanceRuleEngineService } from '@/attendance/domain/services/kvg-attendance-rule-engine.service';
import { OrganizationRuleRepository } from '@/attendance/domain/interface/repositories/organization-rule.repository';

const createMockImport = (overrides: Partial<SwipeReportProps> = {}): SwipeReport => {
	const workDate = new Date('2024-01-15');
	return new SwipeReport({
		id: 'import-1',
		employeeId: 'emp-1',
		employeeName: 'John Doe',
		organizationId: 'org-1',
		organizationName: 'Test Org',
		managerId: 'mgr-1',
		managerName: 'Jane Manager',
		managerPhoneNumber: '1234567890',
		workDate: workDate,
		shiftType: 'regular',
		shiftStart: new Date('2024-01-15T09:00:00Z'),
		shiftEnd: new Date('2024-01-15T18:00:00Z'),
		lateGrace: 15,
		earlyGrace: 15,
		inTime: new Date('2024-01-15T09:05:00Z'),
		outTime: new Date('2024-01-15T18:10:00Z'),
		status: AttendanceStatus.PRESENT,
		timeSpent: 545, // 9 hours 5 minutes
		attendanceType: AttendanceType.FULL_ATTENDANCE,
		isAttendanceProcessed: false,
		createdAt: new Date(),
		updatedAt: new Date(),
		deletedAt: null,
		...overrides
	});
};

describe('PUT /api/attendance/process - Process Attendance Component Test', () => {
	let mockAttendanceRepository: jest.Mocked<AttendanceRepository>;
	let mockAttendanceLogRepository: jest.Mocked<AttendanceLogRepository>;
	let mockSwipeReportRepository: jest.Mocked<SwipeReportRepository>;
	let mockAttendanceMappingRepository: jest.Mocked<AttendanceMappingRepository>;
	let mockOrganizationRuleRepository: jest.Mocked<OrganizationRuleRepository>;
	let mockProcessAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory;
	let mockGetDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory;
	let app: App;

	beforeEach(() => {
		mockAttendanceRepository = {
			findByEmployeeAndDate: jest.fn(),
			bulkSave: jest.fn(),
			update: jest.fn(),
			findByIds: jest.fn(),
			findDiscrepancies: jest.fn(),
			findExistingAttendances: jest.fn().mockResolvedValue([]),
			bulkUpdate: jest.fn()
		};

		mockAttendanceLogRepository = {
			bulkSave: jest.fn()
		};

		mockSwipeReportRepository = {
			findUnprocessed: jest.fn(),
			markProcessed: jest.fn(),
			findExisting: jest.fn(),
			saveBulk: jest.fn(),
			updateBulk: jest.fn(),
			find: jest.fn()
		};

		mockAttendanceMappingRepository = {
			bulkSave: jest.fn()
		};

		mockOrganizationRuleRepository = {
			findEffectiveRulesByOrganizationId: jest.fn().mockResolvedValue([])
		};

		mockProcessAttendanceUseCaseFactory = {
			create: jest.fn(() => {
				return new ProcessAttendanceUseCase(
					mockAttendanceRepository,
					mockOrganizationRuleRepository,
					mockAttendanceLogRepository,
					mockSwipeReportRepository,
					mockAttendanceMappingRepository,
					new KvgAttendanceRuleEngineService()
				);
			})
		};

		mockGetDiscrepancyUseCaseFactory = {
			create: jest.fn()
		};

		app = new App({
			processAttendanceUseCaseFactory: mockProcessAttendanceUseCaseFactory,
			getDiscrepancyUseCaseFactory: mockGetDiscrepancyUseCaseFactory,
			getOrganizationsUseCaseFactory: {} as GetOrganizationsUseCaseFactory,
			getManagersUseCaseFactory: {} as any
		});
	});

	it('should successfully process attendance with valid imports', async () => {
		const mockSwipeReport = createMockImport();
		const mockImports = [
			{
				swipeReport: mockSwipeReport,
				shiftConfig: {
					isLateRuleApplicable: true,
					isEarlyRuleApplicable: true,
					halfDayHours: 4,
					fullDayHours: 9
				},
				organizationId: mockSwipeReport.organizationId
			}
		];

		mockSwipeReportRepository.findUnprocessed.mockResolvedValue(mockImports);
		mockAttendanceRepository.bulkSave.mockResolvedValue(undefined);
		mockAttendanceLogRepository.bulkSave.mockResolvedValue(undefined);
		mockSwipeReportRepository.markProcessed.mockResolvedValue(undefined);

		const response = await request(app.getApp()).put('/api/attendance/process').expect(200);

		expect(response.body.success).toBe(true);
		expect(mockAttendanceRepository.bulkSave).toHaveBeenCalledTimes(1);
		expect(mockAttendanceRepository.bulkSave).toHaveBeenCalledWith(
			expect.arrayContaining([expect.any(Object)])
		);
		expect(mockAttendanceLogRepository.bulkSave).toHaveBeenCalledTimes(1);
		expect(mockAttendanceLogRepository.bulkSave).toHaveBeenCalledWith(
			expect.arrayContaining([expect.any(Object)])
		);
		expect(mockSwipeReportRepository.markProcessed).toHaveBeenCalledWith(['import-1']);
	});

	it('should return success when no unprocessed imports exist', async () => {
		mockSwipeReportRepository.findUnprocessed.mockResolvedValue([]);

		const response = await request(app.getApp()).put('/api/attendance/process').expect(200);

		expect(response.body.success).toBe(true);
		expect(mockAttendanceRepository.bulkSave).not.toHaveBeenCalled();
		expect(mockAttendanceLogRepository.bulkSave).not.toHaveBeenCalled();
	});

	it('should create discrepancy for late arrival', async () => {
		const mockSwipeReport = createMockImport({
			inTime: new Date('2024-01-15T09:30:00Z')
		});
		const mockImports = [
			{
				swipeReport: mockSwipeReport,
				shiftConfig: {
					isLateRuleApplicable: true,
					isEarlyRuleApplicable: true,
					halfDayHours: 4,
					fullDayHours: 9
				},
				organizationId: mockSwipeReport.organizationId
			}
		];

		mockSwipeReportRepository.findUnprocessed.mockResolvedValue(mockImports);
		mockAttendanceRepository.bulkSave.mockResolvedValue(undefined);
		mockAttendanceLogRepository.bulkSave.mockResolvedValue(undefined);
		mockSwipeReportRepository.markProcessed.mockResolvedValue(undefined);

		const response = await request(app.getApp()).put('/api/attendance/process').expect(200);

		expect(response.body.success).toBe(true);
		expect(mockAttendanceRepository.bulkSave).toHaveBeenCalledTimes(1);
		expect(mockAttendanceLogRepository.bulkSave).toHaveBeenCalledTimes(1);
	});

	it('should handle repository errors gracefully', async () => {
		mockSwipeReportRepository.findUnprocessed.mockRejectedValue(
			new Error('Database connection failed')
		);

		const response = await request(app.getApp()).put('/api/attendance/process').expect(500);

		expect(response.body.message).toBeDefined();
	});
});
