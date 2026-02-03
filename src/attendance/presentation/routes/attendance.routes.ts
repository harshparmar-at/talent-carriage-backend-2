import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { Router } from 'express';
import { ProcessAttendanceController } from '@/attendance/presentation/controllers/process-attendance.controller';
import { GetDiscrepancyController } from '@/attendance/presentation/controllers/get-discrepancy.controller';
import { GetSwipeRecordsController } from '@/attendance/presentation/controllers/get-swipe-records.controller';
import { ResolveDiscrepancyController } from '@/attendance/presentation/controllers/resolve-discrepancy.controller';
import { GetSwipeRecordsUseCaseFactory } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records.use-case.factory';
import { ResolveDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/resolve-discrepancy/resolve-discrepancy.use-case.factory';
import { ControllerFactory } from '@/shared/presentation/http/controllerFactory';
import { UploadAttendanceFileController } from '@/attendance/presentation/controllers/upload-attendance-file.controller';
import { UploadAttendanceFileUseCaseFactory } from '@/attendance/application/use-case/import-attendance/upload-attendance-file.use-case.factory';
import { DownloadSampleAttendanceFileController } from '@/attendance/presentation/controllers/download-sample-attendance-file.controller';
import { DownloadSampleAttendanceFileUseCaseFactory } from '@/attendance/application/use-case/download-sample-attendance-file/download-sample-attendance-file.use-case.factory';
import multer from 'multer';

interface AttendanceRoutesDependencies {
	processAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory;
	getDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory;
}

export const setupAttendanceRoutes = (dependencies: AttendanceRoutesDependencies) => {
	const attendanceRouter = Router();

	const processAttendanceController = new ProcessAttendanceController(
		dependencies.processAttendanceUseCaseFactory
	);
	const getDiscrepancyController = new GetDiscrepancyController(
		dependencies.getDiscrepancyUseCaseFactory
	);

	const getSwipeRecordsController = new GetSwipeRecordsController(
		GetSwipeRecordsUseCaseFactory.create()
	);

	const uploadAttendanceFileController = new UploadAttendanceFileController(
		new UploadAttendanceFileUseCaseFactory().create()
	);

	const downloadSampleAttendanceFileController = new DownloadSampleAttendanceFileController(
		new DownloadSampleAttendanceFileUseCaseFactory()
	);

	const resolveDiscrepancyController = new ResolveDiscrepancyController(
		ResolveDiscrepancyUseCaseFactory.create()
	);

	const upload = multer({
		storage: multer.memoryStorage(),
		limits: {
			fileSize: 10 * 1024 * 1024 // 10MB
		}
	});

	attendanceRouter.put('/process', ControllerFactory.create(processAttendanceController));
	attendanceRouter.get('/discrepancies', ControllerFactory.create(getDiscrepancyController));
	attendanceRouter.put('/resolve', ControllerFactory.create(resolveDiscrepancyController));
	attendanceRouter.get('/swipe-records', ControllerFactory.create(getSwipeRecordsController));
	attendanceRouter.post(
		'/upload',
		upload.single('file'),
		ControllerFactory.create(uploadAttendanceFileController)
	);
	attendanceRouter.get(
		'/download-sample',
		ControllerFactory.create(downloadSampleAttendanceFileController)
	);

	return attendanceRouter;
};
