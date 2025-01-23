import { createClient } from '@/utils/supabase/client';
import { StorageError } from '@supabase/storage-js';

export interface FileMetadata {
  contentType: string;
  size: number;
  lastModified?: number;
  name: string;
}

export interface StorageService {
  uploadFile(
    file: File,
    path: string,
    bucket?: string
  ): Promise<{ path: string; error: StorageError | null }>;
  getFileUrl(path: string, bucket?: string): Promise<{ url: string | null; error: StorageError | null }>;
  deleteFile(path: string, bucket?: string): Promise<{ error: StorageError | null }>;
  listFiles(prefix: string, bucket?: string): Promise<{ files: string[]; error: StorageError | null }>;
}

export class SupabaseStorageService implements StorageService {
  private readonly defaultBucket = 'ai_uploads';
  private supabase = createClient();

  async uploadFile(
    file: File,
    path: string,
    bucket: string = this.defaultBucket
  ): Promise<{ path: string; error: StorageError | null }> {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    return {
      path: data?.path ?? '',
      error: error,
    };
  }

  async getFileUrl(
    path: string,
    bucket: string = this.defaultBucket
  ): Promise<{ url: string | null; error: StorageError | null }> {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .createSignedUrl(path, 3600); // 1 hour expiry

    return {
      url: data?.signedUrl ?? null,
      error: error,
    };
  }

  async deleteFile(
    path: string,
    bucket: string = this.defaultBucket
  ): Promise<{ error: StorageError | null }> {
    const { error } = await this.supabase.storage.from(bucket).remove([path]);
    return { error };
  }

  async listFiles(
    prefix: string,
    bucket: string = this.defaultBucket
  ): Promise<{ files: string[]; error: StorageError | null }> {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .list(prefix);

    return {
      files: data?.map((file) => file.name) ?? [],
      error: error,
    };
  }
}

// Future AWS S3 implementation
export class S3StorageService implements StorageService {
  // Implement AWS S3 specific logic here when needed
  async uploadFile(file: File, path: string): Promise<{ path: string; error: StorageError | null }> {
    throw new Error('AWS S3 implementation not yet available');
  }

  async getFileUrl(path: string): Promise<{ url: string | null; error: StorageError | null }> {
    throw new Error('AWS S3 implementation not yet available');
  }

  async deleteFile(path: string): Promise<{ error: StorageError | null }> {
    throw new Error('AWS S3 implementation not yet available');
  }

  async listFiles(prefix: string): Promise<{ files: string[]; error: StorageError | null }> {
    throw new Error('AWS S3 implementation not yet available');
  }
}

// Storage service factory
export const createStorageService = (provider: 'supabase' | 's3' = 'supabase'): StorageService => {
  switch (provider) {
    case 'supabase':
      return new SupabaseStorageService();
    case 's3':
      return new S3StorageService();
    default:
      throw new Error(`Unsupported storage provider: ${provider}`);
  }
};
