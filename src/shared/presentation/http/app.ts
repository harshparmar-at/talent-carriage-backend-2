import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { setupIndexRoutes } from './routes';
import { errorMiddleware } from './middlewares/errorHandler';
import { middleware as httpContextMiddleware } from 'express-http-context';
import logger from 'morgan';
import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { GetOrganizationsUseCaseFactory } from '@/organization/application/use-case/get-organizations/get-organizations.use-case.factory';
import { GetManagersUseCaseFactory } from '@/employee/application/use-case/get-managers/get-managers.use-case.factory';

export interface AppDependencies {
	processAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory;
	getDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory;
	getOrganizationsUseCaseFactory: GetOrganizationsUseCaseFactory;
	getManagersUseCaseFactory: GetManagersUseCaseFactory;
}

export class App {
	private app: express.Application;

	constructor(private dependencies: AppDependencies) {
		this.app = express();
		this.configureMiddleware();
		this.configureRoutes();
		this.configureErrorHandling();
	}

	private configureMiddleware(): void {
		this.app.use(
			cors({
				origin: true,
				credentials: true
			})
		);
		this.app.use(express.json());
		this.app.use(express.urlencoded({ extended: true }));
		this.app.use(httpContextMiddleware);
		this.app.use(
			logger((tokens, req, res) => {
				try {
					return [
						`[${req.headers['x-forwarded-for']}]` || `[${req.ip}]`,
						`[${tokens.date(req, res, 'clf')}]`,
						`["${tokens.method(req, res)}`,
						`${req.protocol}://${req.hostname}${tokens.url(req, res)}`,
						`HTTP/:${tokens['http-version'](req, res)}"]`,
						`[${tokens.status(req, res)}]`,
						`[${tokens.res(req, res, 'content-length')}]`,
						'-',
						`[${tokens['response-time'](req, res)}]`,
						'ms',
						`[${tokens['user-agent'](req, res)}]`
					].join(' ');
				} catch {
					return 'Error while writing access log from logger middleware';
				}
			})
		);
	}

	private configureRoutes(): void {
		this.app.use('/api', setupIndexRoutes(this.dependencies));
	}

	private configureErrorHandling(): void {
		this.app.use((error: any, req: Request, res: Response, next: NextFunction) => {
			errorMiddleware(error, req, res, next);
		});
	}

	public getApp(): express.Application {
		return this.app;
	}
}
