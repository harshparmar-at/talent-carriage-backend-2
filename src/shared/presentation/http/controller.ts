import { Response } from 'express';
import { HttpRequest } from './http-request';
import { HttpResponse } from './http-response';

export interface Controller {
	handle(httpRequest: HttpRequest, httpResponse: HttpResponse): Promise<Response>;
}
