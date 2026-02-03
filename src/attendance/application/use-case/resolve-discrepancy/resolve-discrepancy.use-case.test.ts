import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { ResolveDiscrepancyUseCase } from '@/attendance/application/use-case/resolve-discrepancy/resolve-discrepancy.use-case';
import { AttendanceBuilder } from '@/attendance/__test__/builders/attendance.builder';
import { AttendanceStatus } from '@/attendance/domain/interface/types';

describe('ResolveDiscrepancyUseCase', () => {
    let attendanceRepository: jest.Mocked<AttendanceRepository>;
    let attendanceLogRepository: jest.Mocked<AttendanceLogRepository>;
    let resolveDiscrepancyUseCase: ResolveDiscrepancyUseCase;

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
        attendanceLogRepository = {
            bulkSave: jest.fn()
        };

        resolveDiscrepancyUseCase = new ResolveDiscrepancyUseCase(
            attendanceRepository,
            attendanceLogRepository
        );
    });

    it('should successfully resolve attendance discrepancy', async () => {
        const attendanceId = 'attendance-123';
        const updatedBy = 'manager-456';
        const newStatus = AttendanceStatus.PRESENT;

        const attendance = new AttendanceBuilder()
            .withId(attendanceId)
            .withManagerId(updatedBy)
            .withIsDiscrepancy(true)
            .withIsManagerActionTaken(false)
            .withStatus(null)
            .withExpectedStatus(AttendanceStatus.ABSENT)
            .build();

        attendanceRepository.findByIds.mockResolvedValue([attendance]);
        
        await resolveDiscrepancyUseCase.execute({
            attendanceId,
            status: newStatus,
            updatedBy
        });

        expect(attendanceRepository.findByIds).toHaveBeenCalledWith([attendanceId]);
        
        expect(attendance.status).toBe(newStatus);
        expect(attendance.isManagerActionTaken).toBe(true);
        expect(attendance.updatedBy).toBe(updatedBy);

        expect(attendanceRepository.update).toHaveBeenCalledWith(attendance);
        expect(attendanceLogRepository.bulkSave).toHaveBeenCalledTimes(1);
    });

    it('should throw error if attendance not found', async () => {
        attendanceRepository.findByIds.mockResolvedValue([]);

        await expect(
            resolveDiscrepancyUseCase.execute({
                attendanceId: 'non-existent',
                status: AttendanceStatus.PRESENT,
                updatedBy: 'manager'
            })
        ).rejects.toThrow('Attendance record not found');

        expect(attendanceRepository.update).not.toHaveBeenCalled();
        expect(attendanceLogRepository.bulkSave).not.toHaveBeenCalled();
    });
});
