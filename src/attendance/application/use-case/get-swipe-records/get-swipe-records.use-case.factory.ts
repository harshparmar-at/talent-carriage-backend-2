import { PrismaSwipeReportRepository } from '@/attendance/infrastructure/repositories/prisma-swipe-report.repository';
import { PrismaOrganizationRepository } from '@/organization/infrastructure/repositories/prisma-organization.repository';
import { GetSwipeRecordsUseCase } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records.use-case';

export class GetSwipeRecordsUseCaseFactory {
	static create(): GetSwipeRecordsUseCase {
		const swipeReportRepository = new PrismaSwipeReportRepository();
		const organizationRepository = new PrismaOrganizationRepository();
		return new GetSwipeRecordsUseCase(swipeReportRepository, organizationRepository);
	}
}
