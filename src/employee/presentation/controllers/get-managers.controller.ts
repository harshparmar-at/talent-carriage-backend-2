import { GetManagersError } from '@/employee/domain/error/employee.error';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';
import { GetManagersMapper } from '@/employee/presentation/mappers/get-managers.mapper';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import { OrganizationNotFoundError } from '@/organization/domain/error/organization.error';

export class GetManagersController implements Controller {
	constructor(private readonly getManagersUseCaseFactory: GetManagersUseCaseFactory) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const { organizationId, search } = httpRequest.query;

			if (!organizationId || typeof organizationId !== 'string') {
				return httpResponse.badRequest({
					message: 'Organization ID is required and must be a string'
				});
			}

			const getManagersUseCase = this.getManagersUseCaseFactory.create();
			const result = await getManagersUseCase.execute({
				organizationId,
				search: typeof search === 'string' ? search : undefined
			});

			if (result.isSuccess) {
				const { managers, total } = result.getValue();
				const responseDto = GetManagersMapper.toDto(managers, total);
				return httpResponse.ok(responseDto);
			}

			const error = result.error();
			if (error instanceof ValidationError) {
				return httpResponse.badRequest({
					message: error.message
				});
			}
			

			if (error instanceof OrganizationNotFoundError) {
				return httpResponse.notFound({
					message: error.message
				});
			}

			if (error instanceof GetManagersError) {
				return httpResponse.serverError({
					message: error.message
				});
			}

			return httpResponse.serverError({
				message: error instanceof Error ? error.message : (error as string)
			});
		} catch (error) {
			return httpResponse.serverError({
				message: 'An unexpected error occurred'
			});
		}
	}
}
