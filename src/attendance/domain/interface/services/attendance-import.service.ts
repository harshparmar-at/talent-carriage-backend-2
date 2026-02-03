export interface AttendanceImportService {
	importFromExcel(buffer: Buffer, organizationId: string): Promise<void>;
}
