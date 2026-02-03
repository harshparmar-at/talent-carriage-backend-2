import { NextFunction, Request, Response } from 'express';
import { Controller } from './controller';
import { HttpResponse } from './http-response';
import { HttpRequest } from './http-request';

export class ControllerFactory {
	static create(ControllerClass: Controller) {
		return async (req: Request, res: Response, next: NextFunction) => {
			const httpResponse = new HttpResponse(res);
			const httpRequest = new HttpRequest(req);
			return ControllerClass.handle(httpRequest, httpResponse);
		};
	}
}
