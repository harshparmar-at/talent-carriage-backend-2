import { Router } from 'express';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';
import { GetManagersController } from '@/employee/presentation/controllers/get-managers.controller';
import { ControllerFactory } from '@/shared/presentation/http/controllerFactory';

const setupEmployeeRoutes = (dependencies: {
	getManagersUseCaseFactory: GetManagersUseCaseFactory;
}) => {
	const employeeRouter = Router();
	const getManagersController = new GetManagersController(
		dependencies.getManagersUseCaseFactory
	);

	employeeRouter.get('/managers', ControllerFactory.create(getManagersController));

	return employeeRouter;
};

export { setupEmployeeRoutes };
