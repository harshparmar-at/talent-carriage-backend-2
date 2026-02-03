import { AttendanceMapping } from '@/attendance/domain/interface/types';

export class AttendanceMappingMapper {
	static toPersistence(mapping: AttendanceMapping) {
		return {
			swipeReportId: mapping.swipeReportId,
			attendanceId: mapping.attendanceId
		};
	}
}
