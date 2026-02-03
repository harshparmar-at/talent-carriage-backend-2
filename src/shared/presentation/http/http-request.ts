import { Request } from 'express';

export class HttpRequest {
	constructor(private request: Request) {}

	get body() {
		return this.request.body;
	}

	get params() {
		return this.request.params;
	}

	get query() {
		return this.request.query;
	}
	get headers() {
		return this.request.headers;
	}

	get file() {
		return this.request.file;
	}
}
