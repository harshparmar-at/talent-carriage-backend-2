import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { Router } from 'express';
import { GetOrganizationsController } from '@/organization/presentation/controllers/get-organizations.controller';
import { ControllerFactory } from '@/shared/presentation/http/controllerFactory';

interface OrganizationRoutesDependencies {
	getOrganizationsUseCaseFactory: GetOrganizationsUseCaseFactory;
}

export const setupOrganizationRoutes = (dependencies: OrganizationRoutesDependencies) => {
	const organizationRouter = Router();

	const getOrganizationsController = new GetOrganizationsController(
		dependencies.getOrganizationsUseCaseFactory
	);

	organizationRouter.get('/', ControllerFactory.create(getOrganizationsController));

	return organizationRouter;
};
