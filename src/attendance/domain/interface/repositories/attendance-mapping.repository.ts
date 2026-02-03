import { AttendanceMapping } from '../types';

export interface AttendanceMappingRepository {
	bulkSave(mappings: AttendanceMapping[]): Promise<void>;
}
