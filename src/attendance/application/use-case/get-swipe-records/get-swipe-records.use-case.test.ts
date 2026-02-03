import { GetSwipeRecordsUseCase } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records.use-case';
import { SwipeReportRepository } from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { OrganizationRepository } from '@/organization/domain/interface/repositories/organization.repository';
import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';

import { GetSwipeRecordsError } from '@/attendance/domain/error/attendance.error';
import {
	InvalidOrganizationIdError,
	OrganizationNotFoundError
} from '@/organization/domain/error/organization.error';
import { ValidationError } from '@/shared/domain/errors/validation.error';

describe('GetSwipeRecordsUseCase', () => {
	let swipeReportRepository: jest.Mocked<SwipeReportRepository>;
	let organizationRepository: jest.Mocked<OrganizationRepository>;
	let getSwipeRecordsUseCase: GetSwipeRecordsUseCase;

	beforeAll(() => {
		jest.spyOn(console, 'error').mockImplementation(() => {});
	});

	afterAll(() => {
		jest.restoreAllMocks();
	});

	beforeEach(() => {
		swipeReportRepository = {
			findUnprocessed: jest.fn(),
			markProcessed: jest.fn(),
			find: jest.fn(),
			findExisting: jest.fn(),
			saveBulk: jest.fn(),
			updateBulk: jest.fn()
		};

		organizationRepository = {
			findAll: jest.fn(),
			findById: jest.fn()
		};

		getSwipeRecordsUseCase = new GetSwipeRecordsUseCase(
			swipeReportRepository,
			organizationRepository
		);
	});

	it('should return swipe records successfully', async () => {
		const organizationId = '00000000-0000-0000-0000-000000000000';
		const mockSwipeReports: SwipeReport[] = [
			{
				id: '1',
				employeeId: 'emp-1',
				organizationId,
				workDate: new Date(),
				status: AttendanceStatus.PRESENT,
				inTime: new Date(),
				outTime: new Date(),
				timeSpent: new Date(),
				attendanceType: AttendanceType.FULL_ATTENDANCE,
				isAttendanceProcessed: false,
				createdAt: new Date(),
				updatedAt: new Date(),
				employee: {
					id: 'emp-1',
					name: 'John Doe',
					code: 'E001',
					organizationId
				},
				organization: {
					id: organizationId,
					name: 'Test Org',
					code: 'ORG001'
				}
			} as unknown as SwipeReport
		];

		organizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		swipeReportRepository.find.mockResolvedValue({
			data: mockSwipeReports,
			total: 1
		});

		const result = await getSwipeRecordsUseCase.execute({
			organizationId,
			page: 1,
			limit: 10
		});

		expect(result.isSuccess).toBe(true);
		expect(result.getValue().swipeRecords).toHaveLength(1);
		expect(result.getValue().total).toBe(1);
		expect(organizationRepository.findById).toHaveBeenCalledWith(organizationId);
		expect(swipeReportRepository.find).toHaveBeenCalledWith({
			organizationId,
			date: undefined,
			page: 1,
			limit: 10
		});
	});

	it('should return error if organizationId is missing', async () => {
		const result = await getSwipeRecordsUseCase.execute({
			organizationId: ''
		});

		expect(result.isFailure).toBe(true);
		expect(result.error()).toBeInstanceOf(ValidationError);
	});

	it('should return error if organizationId format is invalid', async () => {
		const result = await getSwipeRecordsUseCase.execute({
			organizationId: 'invalid-uuid'
		});

		expect(result.isFailure).toBe(true);
		expect(result.error()).toBeInstanceOf(InvalidOrganizationIdError);
	});

	it('should return error if organization is not found', async () => {
		const organizationId = '00000000-0000-0000-0000-000000000000';
		organizationRepository.findById.mockResolvedValue(null);

		const result = await getSwipeRecordsUseCase.execute({
			organizationId
		});

		expect(result.isFailure).toBe(true);
		expect(result.error()).toBeInstanceOf(OrganizationNotFoundError);
	});

	it('should return error if repository throws error', async () => {
		const organizationId = '00000000-0000-0000-0000-000000000000';
		organizationRepository.findById.mockResolvedValue({ id: organizationId } as any);
		swipeReportRepository.find.mockRejectedValue(new Error('DB Error'));

		const result = await getSwipeRecordsUseCase.execute({
			organizationId
		});

		expect(result.isFailure).toBe(true);
		expect(result.error()).toBeInstanceOf(GetSwipeRecordsError);
	});
});
