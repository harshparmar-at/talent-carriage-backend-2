import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { GetSwipeRecordsResponseDto } from '@/attendance/presentation/interfaces/get-swipe-records-response.dto';

export class GetSwipeRecordsMapper {
	static toDto(swipeRecords: SwipeReport[]): GetSwipeRecordsResponseDto[] {
		return swipeRecords.map((swipeRecord) => {
			return {
				id: swipeRecord.id,
				employeeId: swipeRecord.employeeId,
				employeeName: swipeRecord.employeeName,
				organizationId: swipeRecord.organizationId,
				organizationName: swipeRecord.organizationName,
				managerId: swipeRecord.managerId,
				managerName: swipeRecord.managerName,
				workDate: swipeRecord.workDate.toISOString(),
				shiftType: swipeRecord.shiftType,
				shiftStart: swipeRecord.shiftStart.toISOString(),
				shiftEnd: swipeRecord.shiftEnd.toISOString(),
				inTime: swipeRecord.inTime?.toISOString(),
				outTime: swipeRecord.outTime?.toISOString(),
				status: swipeRecord.status,
				timeSpent: swipeRecord.timeSpent?.toString(),
				attendanceType: swipeRecord.attendanceType
			};
		});
	}
}
