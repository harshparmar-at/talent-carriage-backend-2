export interface FileData {
	buffer: Buffer;
	originalFileName: string;
	mimeType: string;
	size: number;
}

export interface FileStorageResult {
	fileName: string;
	filePath: string;
}

/**
 * Domain service interface for file storage operations.
 * Implementations should handle the actual file system operations.
 */
export interface FileStorageService {
	/**
	 * Save a file to the storage system
	 * @param fileData - The file data to save
	 * @returns Promise with the saved file name and path
	 */
	saveFile(fileData: FileData): Promise<FileStorageResult>;
}
