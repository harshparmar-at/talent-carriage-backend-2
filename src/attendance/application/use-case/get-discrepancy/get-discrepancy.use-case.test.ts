import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { GetDiscrepancyUseCase } from './get-discrepancy.use-case';
import { AttendanceBuilder } from '@/attendance/__test__/builders/attendance.builder';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetDiscrepancyError } from '@/attendance/domain/error/attendance.error';
import { AttendanceStatus } from '@/attendance/domain/interface/types';

describe('GetDiscrepancyUseCase', () => {
	let attendanceRepository: jest.Mocked<AttendanceRepository>;
	let getDiscrepancyUseCase: GetDiscrepancyUseCase;

	beforeEach(() => {
		attendanceRepository = {
			findByEmployeeAndDate: jest.fn(),
			bulkSave: jest.fn(),
			update: jest.fn(),
			findByIds: jest.fn(),
			findDiscrepancies: jest.fn(),
			findExistingAttendances: jest.fn(),
			bulkUpdate: jest.fn()
		};

		getDiscrepancyUseCase = new GetDiscrepancyUseCase(attendanceRepository);
	});

	describe('Successful discrepancy retrieval', () => {
		it('should return attendances with discrepancies when found by managerId with specific date', async () => {
			const managerId = 'manager-456';
			const organizationId = 'org-123';
			const date = new Date('2025-10-28');

			const attendance = new AttendanceBuilder()
				.withId('attendance-1')
				.withEmployeeId('101')
				.withEmployeeName('Alice Johnson')
				.withManagerId(managerId)
				.withStatus(null)
				.withImportStatus(AttendanceStatus.PRESENT)
				.withExpectedStatus(AttendanceStatus.PRESENT)
				.withIsDiscrepancy(true)
				.withIsManagerActionTaken(false)
				.build();

			attendanceRepository.findDiscrepancies.mockResolvedValue({
				data: [attendance],
				total: 1
			});

			const result = await getDiscrepancyUseCase.execute({ organizationId, managerId, date });

			expect(result.isSuccess).toBe(true);
			const { discrepancies, total } = result.getValue();
			expect(discrepancies).toHaveLength(1);
			expect(total).toBe(1);
			expect(discrepancies[0].id).toBe('attendance-1');
			expect(discrepancies[0].isDiscrepancy).toBe(true);
			expect(discrepancies[0].expectedStatus).toBe(AttendanceStatus.PRESENT);
			expect(discrepancies[0].status).toBe(null);
			expect(discrepancies[0].isManagerActionTaken).toBe(false);

			expect(attendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
				organizationId,
				managerId,
				date,
				1,
				25,
				undefined
			);
		});

		it('should return empty array when no discrepancy is found', async () => {
			const managerId = 'manager-789';
			const organizationId = 'org-123';
			const date = new Date('2025-10-28');
			attendanceRepository.findDiscrepancies.mockResolvedValue({ data: [], total: 0 });

			const result = await getDiscrepancyUseCase.execute({ organizationId, managerId, date });

			expect(result.isSuccess).toBe(true);
			const { discrepancies, total } = result.getValue();
			expect(discrepancies).toEqual([]);
			expect(total).toBe(0);

			expect(attendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
				organizationId,
				managerId,
				date,
				1,
				25,
				undefined
			);
		});

		it('should fetch discrepancies for all managers when managerId is not provided', async () => {
			const date = new Date('2025-10-28');
			const organizationId = 'org-123';

			const attendance = new AttendanceBuilder()
				.withId('attendance-1')
				.withEmployeeId('101')
				.withEmployeeName('Alice Johnson')
				.withManagerId('manager-xyz')
				.withStatus(null)
				.withImportStatus(AttendanceStatus.PRESENT)
				.withExpectedStatus(AttendanceStatus.PRESENT)
				.withIsDiscrepancy(true)
				.withIsManagerActionTaken(false)
				.build();

			attendanceRepository.findDiscrepancies.mockResolvedValue({
				data: [attendance],
				total: 1
			});

			const result = await getDiscrepancyUseCase.execute({ organizationId, date });

			expect(result.isSuccess).toBe(true);
			const { discrepancies, total } = result.getValue();
			expect(discrepancies).toHaveLength(1);
			expect(total).toBe(1);
			expect(attendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
				organizationId,
				undefined,
				date,
				1,
				25,
				undefined
			);
		});
	});

	describe('Resolved/Unresolved Filtering', () => {
		it('should pass isResolved=true to repository when requested', async () => {
			const organizationId = 'org-123';
			const date = new Date('2025-10-28');

			attendanceRepository.findDiscrepancies.mockResolvedValue({
				data: [],
				total: 0
			});

			await getDiscrepancyUseCase.execute({
				organizationId,
				date,
				isResolved: true
			});

			expect(attendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
				organizationId,
				undefined,
				date,
				1,
				25,
				true
			);
		});

		it('should pass isResolved=false to repository when requested', async () => {
			const organizationId = 'org-123';
			const date = new Date('2025-10-28');

			attendanceRepository.findDiscrepancies.mockResolvedValue({
				data: [],
				total: 0
			});

			await getDiscrepancyUseCase.execute({
				organizationId,
				date,
				isResolved: false
			});

			expect(attendanceRepository.findDiscrepancies).toHaveBeenCalledWith(
				organizationId,
				undefined,
				date,
				1,
				25,
				false
			);
		});
	});

	describe('Error handling', () => {
		it('should return GetDiscrepancyError when repository throws an unexpected error', async () => {
			const managerId = 'manager-123';
			const organizationId = 'org-123';
			const repositoryError = new Error('Database connection failed');
			attendanceRepository.findDiscrepancies.mockRejectedValue(repositoryError);

			const result = await getDiscrepancyUseCase.execute({ organizationId, managerId });

			expect(result.isFailure).toBe(true);
			expect(result.error()).toBeInstanceOf(GetDiscrepancyError);
			expect(result.errorMessage()).toBe('Failed to get discrepancy');
		});

		it('should propagate ValidationError when repository throws ValidationError', async () => {
			const managerId = 'manager-123';
			const organizationId = 'org-123';
			const validationError = new ValidationError('Invalid manager ID format');
			attendanceRepository.findDiscrepancies.mockRejectedValue(validationError);

			const result = await getDiscrepancyUseCase.execute({ organizationId, managerId });

			expect(result.isFailure).toBe(true);
			expect(result.error()).toBeInstanceOf(ValidationError);
			expect(result.errorMessage()).toBe('Invalid manager ID format');
		});
	});
});
