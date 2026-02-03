import { setupAttendanceRoutes } from '@/attendance/presentation/routes/attendance.routes';
import { setupOrganizationRoutes } from '@/organization/presentation/routes/organization.routes';
import whatsappRoutes from '@/whatsApp/whatsApp-chats/whatsapp.routes';
import { setupEmployeeRoutes } from '@/employee/presentation/routes/employee.routes';
import { Router } from 'express';
import { AppDependencies } from '../app';

const router = Router();

export const setupIndexRoutes = (dependencies: AppDependencies) => {
	const attendanceRoutes = setupAttendanceRoutes({
		processAttendanceUseCaseFactory: dependencies.processAttendanceUseCaseFactory,
		getDiscrepancyUseCaseFactory: dependencies.getDiscrepancyUseCaseFactory
	});

	const organizationRoutes = setupOrganizationRoutes({
		getOrganizationsUseCaseFactory: dependencies.getOrganizationsUseCaseFactory
	});

	const employeeRoutes = setupEmployeeRoutes({
		getManagersUseCaseFactory: dependencies.getManagersUseCaseFactory
	});

	router.get('/health', (req, res) => {
		res.send({ status: 'ok', timestamp: new Date().toISOString() });
	});

	router.use('/attendance', attendanceRoutes);
	router.use('/organizations', organizationRoutes);
	router.use('/whatsapp', whatsappRoutes);
	router.use('/employees', employeeRoutes);

	return router;
};

export { router };
