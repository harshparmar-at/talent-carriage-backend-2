import { Response } from 'express';

export class HttpResponse {
	constructor(private response: Response) {}

	ok<T>(data: T) {
		return this.response.status(200).json(data);
	}

	created<T>(data: T) {
		return this.response.status(201).json(data);
	}

	badRequest<T>(data: T) {
		return this.response.status(400).json(data);
	}

	unauthorized<T>(data: T) {
		return this.response.status(401).json(data);
	}

	forbidden<T>(data: T) {
		return this.response.status(403).json(data);
	}

	notFound<T>(data: T) {
		return this.response.status(404).json(data);
	}

	serverError<T>(data: T) {
		return this.response.status(500).json(data);
	}

	conflict<T>(data: T) {
		return this.response.status(409).json(data);
	}
	redirect(url: string, statusCode: number = 302) {
		this.response.redirect(statusCode, url);
		return this.response;
	}
	badGateway<T>(data: T) {
		return this.response.status(502).json(data);
	}
}
