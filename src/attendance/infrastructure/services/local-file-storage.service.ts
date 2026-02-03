import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import {
	FileStorageService,
	FileData,
	FileStorageResult
} from '@/attendance/domain/interface/services/file-storage.service';

export class LocalFileStorageService implements FileStorageService {
	private readonly uploadDir = path.join(process.cwd(), 'src', 'uploads');

	async saveFile(fileData: FileData): Promise<FileStorageResult> {
		// Ensure upload directory exists
		// await this.ensureUploadDir();

		// Generate unique filename
		const fileExtension = path.extname(fileData.originalFileName);
		const fileName = `${randomUUID()}${fileExtension}`;
		const filePath = path.join(this.uploadDir, fileName);

		// Write file
		await fs.writeFile(filePath, fileData.buffer);

		return {
			fileName,
			filePath
		};
	}

	// private async ensureUploadDir(): Promise<void> {
	// 	try {
	// 		await fs.access(this.uploadDir);
	// 	} catch {
	// 		await fs.mkdir(this.uploadDir, { recursive: true });
	// 	}
	// }
}
