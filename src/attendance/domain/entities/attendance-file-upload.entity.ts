import { randomUUID } from 'crypto';

export interface AttendanceFileUploadProps {
	id?: string;
	fileName: string;
	originalFileName: string;
	fileSize: number;
	mimeType: string;
	organizationId: string;
	filePath: string;
	uploadedAt?: Date;
}

export class AttendanceFileUpload {
	public readonly id: string;
	public readonly fileName: string;
	public readonly originalFileName: string;
	public readonly fileSize: number;
	public readonly mimeType: string;
	public readonly organizationId: string;
	public readonly filePath: string;
	public readonly uploadedAt: Date;

	private constructor(props: AttendanceFileUploadProps) {
		this.id = props.id ?? randomUUID();
		this.fileName = props.fileName;
		this.originalFileName = props.originalFileName;
		this.fileSize = props.fileSize;
		this.mimeType = props.mimeType;
		this.organizationId = props.organizationId;
		this.filePath = props.filePath;
		this.uploadedAt = props.uploadedAt ?? new Date();
	}

	public static create(props: AttendanceFileUploadProps): AttendanceFileUpload {
		return new AttendanceFileUpload(props);
	}
}
