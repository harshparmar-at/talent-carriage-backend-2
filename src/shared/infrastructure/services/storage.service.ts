import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  DeleteObjectsCommand,
  GetObjectCommandOutput,
} from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import { StorageService } from '@/shared/domain/interfaces/storage-service.interface';

export class S3StorageService implements StorageService {
  private readonly client: S3Client;
  private readonly bucketName: string;

  constructor(bucketName: string) {
    this.client = new S3Client({ region: process.env.AWS_REGION || 'ap-south-1' });
    this.bucketName = bucketName;
  }

  async upload(key: string, data: object | Buffer, contentType?: string): Promise<void> {
    let body: Buffer;
    let finalContentType = contentType;

    if (Buffer.isBuffer(data)) {
      body = data;
      if (!finalContentType) {
        finalContentType = 'application/octet-stream';
      }
    } else {
      body = Buffer.from(JSON.stringify(data), 'utf-8');
      if (!finalContentType) {
        finalContentType = 'application/json';
      }
    }

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: finalContentType,
      })
    );
  }

  async getFile(key: string): Promise<Buffer> {
    const response: GetObjectCommandOutput = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })
    );

    if (!response.Body) {
      throw new Error(`No data found for key: ${key}`);
    }

    return this.streamToBuffer(response.Body as Readable);
  }

  async getJson<T extends object>(key: string): Promise<T> {
    const buffer = await this.getFile(key);
    return JSON.parse(buffer.toString('utf8')) as T;
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })
    );
  }

  async getAllJsonByPrefix<T extends object>(prefix: string): Promise<T[]> {
    const response = await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: prefix,
      })
    );

    if (!response.Contents) {
      return [];
    }

    const results: (T | null)[] = await Promise.all(
      response.Contents.map(async (item) => {
        if (!item.Key) return null;
        try {
          return await this.getJson<T>(item.Key);
        } catch (error) {
          console.error(`Error parsing JSON for key ${item.Key}:`, error);
          return null;
        }
      })
    );

    return results.filter((r): r is T => r !== null);
  }

  async deleteFolder(prefix: string): Promise<void> {
    const listedObjects = await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: prefix,
      })
    );

    if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
      return;
    }

    const deleteParams = {
      Bucket: this.bucketName,
      Delete: {
        Objects: listedObjects.Contents.map((content) => ({ Key: content.Key! })),
      },
    };

    await this.client.send(new DeleteObjectsCommand(deleteParams));

    if (listedObjects.IsTruncated) {
      await this.deleteFolder(prefix);
    }
  }

  private streamToBuffer(stream: Readable): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('error', (err) => reject(err));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }
}
