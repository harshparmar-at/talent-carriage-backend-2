import { SwipeReport, SwipeReportProps } from '@/attendance/domain/entities/swipe-report.entity';
import { ShiftConfig } from '@/attendance/domain/interface/types';

export interface UnprocessedSwipeRecord {
	swipeReport: SwipeReport;
	shiftConfig: ShiftConfig;
	organizationId: string;
}

export interface SwipeReportRepository {
	findUnprocessed(): Promise<UnprocessedSwipeRecord[]>;
	markProcessed(ids: string[]): Promise<void>;
	findExisting(employeeIds: string[], workDates: Date[]): Promise<SwipeReport[]>;
	saveBulk(reports: SwipeReport[]): Promise<void>;
	updateBulk(ids: string[], data: Partial<SwipeReportProps>[]): Promise<void>;
	find(criteria: {
		organizationId: string;
		date?: Date;
		page: number;
		limit: number;
	}): Promise<{ data: SwipeReport[]; total: number }>;
}
