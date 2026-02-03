import { App } from '@/shared/presentation/http/app';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { GetDiscrepancyUseCase } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import request from 'supertest';
import { AttendanceBuilder } from '@/attendance/__test__/builders/attendance.builder';
import { AttendanceStatus } from '@/attendance/domain/interface/types';

describe('GET /api/attendance/discrepancies - Get Discrepancy Component Test', () => {
	let mockAttendanceRepository: jest.Mocked<AttendanceRepository>;
	let mockGetDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory;
	let mockProcessAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory;
	let app: App;

	beforeEach(() => {
		mockAttendanceRepository = {
			findByEmployeeAndDate: jest.fn(),
			bulkSave: jest.fn(),
			update: jest.fn(),
			findByIds: jest.fn(),
			findDiscrepancies: jest.fn(),
			findExistingAttendances: jest.fn(),
			bulkUpdate: jest.fn()
		};

		mockGetDiscrepancyUseCaseFactory = {
			create: jest.fn(() => {
				return new GetDiscrepancyUseCase(mockAttendanceRepository);
			})
		};

		mockProcessAttendanceUseCaseFactory = {
			create: jest.fn()
		};

		app = new App({
			processAttendanceUseCaseFactory: mockProcessAttendanceUseCaseFactory,
			getDiscrepancyUseCaseFactory: mockGetDiscrepancyUseCaseFactory,
			getOrganizationsUseCaseFactory: {} as GetOrganizationsUseCaseFactory,
			getManagersUseCaseFactory: {} as any
		});
	});

	it('should successfully get discrepancies for a manager', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';
		const testDate = new Date('2025-10-31');

		const mockAttendance = new AttendanceBuilder()
			.withEmployeeId('EMP001')
			.withEmployeeName('John Doe')
			.withOrganizationId('ORG001')
			.withOrganizationName('Test Organization')
			.withManagerId('MGR001')
			.withManagerName('Jane Manager')
			.withManagerPhoneNumber('1234567890')
			.withWorkDate(testDate.toISOString())
			.withShiftType('REGULAR')
			.withShiftStart(new Date('2025-10-31T09:00:00Z').toISOString())
			.withShiftEnd(new Date('2025-10-31T17:00:00Z').toISOString())
			.withStatus(null)
			.withImportStatus(AttendanceStatus.ABSENT)
			.withExpectedStatus(AttendanceStatus.LATE_COMING)
			.withIsDiscrepancy(true)
			.withIsManagerActionTaken(false)
			.build();

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [mockAttendance],
			total: 1
		});

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, date: '2025-10-31', organizationId })
			.expect(200);

		expect(response.body.discrepancies).toHaveLength(1);
		expect(response.body.total).toBe(1);
		expect(response.body.discrepancies[0].id).toBe(mockAttendance.id);
		expect(response.body.discrepancies[0].employeeId).toBe('EMP001');
		expect(response.body.discrepancies[0].expectedStatus).toBe(AttendanceStatus.LATE_COMING);
		expect(mockAttendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
			organizationId,
			managerId,
			expect.any(Date),
			1,
			25,
			false
		);
	});

	it('should get discrepancies without date filter (uses previous day)', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';

		const mockAttendance = new AttendanceBuilder()
			.withEmployeeId('EMP002')
			.withEmployeeName('Alice Smith')
			.withOrganizationId('ORG001')
			.withOrganizationName('Test Organization')
			.withManagerId('MGR001')
			.withManagerName('Jane Manager')
			.withManagerPhoneNumber('1234567890')
			.withWorkDate(new Date().toISOString())
			.withShiftType('REGULAR')
			.withShiftStart(new Date('2025-10-31T09:00:00Z').toISOString())
			.withShiftEnd(new Date('2025-10-31T17:00:00Z').toISOString())
			.withStatus(null)
			.withImportStatus(AttendanceStatus.PRESENT)
			.withExpectedStatus(AttendanceStatus.EARLY_LEAVING)
			.withIsDiscrepancy(true)
			.withIsManagerActionTaken(false)
			.build();

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [mockAttendance],
			total: 1
		});

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, organizationId })
			.expect(200);

		expect(response.body.discrepancies).toHaveLength(1);
		expect(mockAttendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
			organizationId,
			managerId,
			expect.any(Date),
			1,
			25,
			false
		);
	});

	it('should return empty array when no discrepancies found', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [],
			total: 0
		});

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, date: '2025-10-31', organizationId })
			.expect(200);

		expect(response.body.discrepancies).toEqual([]);
		expect(response.body.total).toBe(0);
	});

	it('should return multiple discrepancies with attendances', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';

		const mockAttendance1 = new AttendanceBuilder()
			.withEmployeeId('EMP001')
			.withEmployeeName('John Doe')
			.withOrganizationId('ORG001')
			.withOrganizationName('Test Organization')
			.withManagerId('MGR001')
			.withManagerName('Jane Manager')
			.withManagerPhoneNumber('1234567890')
			.withWorkDate(new Date('2025-10-31').toISOString())
			.withShiftType('REGULAR')
			.withShiftStart(new Date('2025-10-31T09:00:00Z').toISOString())
			.withShiftEnd(new Date('2025-10-31T17:00:00Z').toISOString())
			.withStatus(null)
			.withImportStatus(AttendanceStatus.PRESENT)
			.withExpectedStatus(AttendanceStatus.LATE_COMING)
			.withIsDiscrepancy(true)
			.withIsManagerActionTaken(false)
			.build();

		const mockAttendance2 = new AttendanceBuilder()
			.withEmployeeId('EMP002')
			.withEmployeeName('Alice Smith')
			.withOrganizationId('ORG001')
			.withOrganizationName('Test Organization')
			.withManagerId('MGR001')
			.withManagerName('Jane Manager')
			.withManagerPhoneNumber('1234567890')
			.withWorkDate(new Date('2025-10-31').toISOString())
			.withShiftType('REGULAR')
			.withShiftStart(new Date('2025-10-31T09:00:00Z').toISOString())
			.withShiftEnd(new Date('2025-10-31T17:00:00Z').toISOString())
			.withStatus(null)
			.withImportStatus(AttendanceStatus.PRESENT)
			.withExpectedStatus(AttendanceStatus.EARLY_LEAVING)
			.withIsDiscrepancy(true)
			.withIsManagerActionTaken(false)
			.build();

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [mockAttendance1, mockAttendance2],
			total: 2
		});

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, date: '2025-10-31', organizationId })
			.expect(200);

		expect(response.body.discrepancies).toHaveLength(2);
		expect(response.body.total).toBe(2);
	});

	it('should succeed and query all managers when managerId is missing', async () => {
		const organizationId = 'ORG001';

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [],
			total: 0
		});

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ date: '2025-10-31', organizationId })
			.expect(200);

		expect(response.body.discrepancies).toEqual([]);
		expect(mockAttendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
			organizationId,
			undefined,
			expect.any(Date),
			1,
			25,
			false
		);
	});

	it('should return 400 when date format is invalid', async () => {
		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId: 'MGR001', date: 'invalid-date', organizationId: 'ORG001' })
			.expect(400);

		expect(response.body.message).toBe(
			'Invalid date format. Use YYYY-MM-DD format (e.g., 2025-10-31)'
		);
		expect(mockAttendanceRepository.findDiscrepancies).not.toHaveBeenCalled();
	});

	it('should handle repository errors gracefully', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';
		mockAttendanceRepository.findDiscrepancies.mockRejectedValue(
			new Error('Database connection failed')
		);

		const response = await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, date: '2025-10-31', organizationId })
			.expect(500);

		expect(response.body.message).toBeDefined();
	});

	it('should get resolved discrepancies when isResolved=true', async () => {
		const managerId = 'MGR001';
		const organizationId = 'ORG001';

		mockAttendanceRepository.findDiscrepancies.mockResolvedValue({
			data: [],
			total: 0
		});

		await request(app.getApp())
			.get('/api/attendance/discrepancies')
			.query({ managerId, organizationId, isResolved: 'true' })
			.expect(200);

		expect(mockAttendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
			organizationId,
			managerId,
			expect.any(Date),
			1,
			25,
			true
		);
	});
});
