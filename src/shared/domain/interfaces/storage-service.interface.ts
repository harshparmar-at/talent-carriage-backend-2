export interface StorageService {
  upload(key: string, data: object | Buffer, contentType?: string): Promise<void>;
  getJson<T extends object>(key: string): Promise<T>;
  getFile(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  getAllJsonByPrefix<T extends object>(prefix: string): Promise<T[]>;
  deleteFolder(prefix: string): Promise<void>;
}
