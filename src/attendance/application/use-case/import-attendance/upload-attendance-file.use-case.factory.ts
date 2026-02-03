import { UploadAttendanceFileUseCase } from './upload-attendance-file.use-case';
import { LocalFileStorageService } from '@/attendance/infrastructure/services/local-file-storage.service';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { AttendanceImportImplService } from '@/attendance/domain/services/attendance-import-impl.service';
import { AttendanceValidationImplService } from '@/attendance/domain/services/attendance-validation-impl.service';
import { PrismaSwipeReportRepository } from '@/attendance/infrastructure/repositories/prisma-swipe-report.repository';
import { PrismaEmployeeRepository } from '@/employee/infrastructure/repositories/prisma-employee.repository';
import { S3StorageService } from '@/shared/infrastructure/services/storage.service';

export class UploadAttendanceFileUseCaseFactory {
	create() {
		const fileStorageService = new LocalFileStorageService();
		const swipeReportRepository = new PrismaSwipeReportRepository();
		const employeeRepository = new PrismaEmployeeRepository();
		const attendanceImportService = new AttendanceImportImplService(
			swipeReportRepository,
			employeeRepository
		);
		const bucketName = process.env.S3_BUCKET_NAME || 'NOT_SET';
		if (bucketName === 'NOT_SET') {
			console.warn(
				'⚠️ S3_BUCKET_NAME not configured. S3 Storage Service will not work correctly.'
			);
		}
		const storageService = new S3StorageService(bucketName);
		const processAttendanceUseCase = new ProcessAttendanceUseCaseFactory().create();
		const attendanceValidationService = new AttendanceValidationImplService();

		return new UploadAttendanceFileUseCase(
			fileStorageService,
			attendanceImportService,
			processAttendanceUseCase,
			attendanceValidationService,
			storageService
		);
	}
}
