import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { GetOrganizationsError } from '@/organization/domain/error/organization.error';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import { GetOrganizationsMapper } from '@/organization/presentation/mappers/get-organizations.mapper';

export class GetOrganizationsController implements Controller {
	constructor(
		private readonly getOrganizationsUseCaseFactory: GetOrganizationsUseCaseFactory
	) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const { id } = httpRequest.query;

			const getOrganizationsUseCase = this.getOrganizationsUseCaseFactory.create();
			const result = await getOrganizationsUseCase.execute({
				id: id as string | undefined
			});

			if (result.isSuccess) {
				const organizations = GetOrganizationsMapper.toDto(result.getValue());

				return httpResponse.ok({ organizations });
			}

			const error = result.error();
			if (error instanceof ValidationError) {
				return httpResponse.badRequest({
					message: error.message
				});
			}

			if (error instanceof GetOrganizationsError) {
				return httpResponse.serverError({
					message: error.message
				});
			}

			return httpResponse.serverError({
				message: 'Failed to get organizations'
			});
		} catch (error) {
			return httpResponse.serverError({
				message: 'An unexpected error occurred while fetching organizations'
			});
		}
	}
}
