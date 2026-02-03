import { AttendanceLog } from '../../entities/attendance-log.entity';

export interface AttendanceLogRepository {
	bulkSave(logs: AttendanceLog[]): Promise<void>;
}
