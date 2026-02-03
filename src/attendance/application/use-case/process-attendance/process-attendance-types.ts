import { ProcessAttendanceError } from '@/attendance/domain/error/attendance.error';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { Result } from '@/shared/domain/result';
import { Attendance } from '@/attendance/domain/entities/attendance.entity';

export type ProcessAttendanceResponse = Result<
	Attendance[],
	ValidationError | ProcessAttendanceError
>;
