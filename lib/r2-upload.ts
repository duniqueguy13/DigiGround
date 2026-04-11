import { generateAdjectiveAnimalName } from './name-generator';

interface UploadOptions {
  file: File;
  userId?: string;
  tier: 'free' | 'paid';
  expirationDays?: number;
  onProgress?: (progress: number) => void;
}

interface UploadResult {
  id: string;
  name: string;
  size: number;
  url: string;
  shareUrl: string;
  expiresAt?: string;
}

const DROP_SUBDOMAIN = process.env.NEXT_PUBLIC_DROP_URL || 'http://localhost:3000';

export async function uploadToR2({
  file,
  userId,
  tier,
  expirationDays = 7,
  onProgress,
}: UploadOptions): Promise<UploadResult> {
  // Create form data
  const formData = new FormData();
  formData.append('file', file);
  formData.append('tier', tier);
  formData.append('expirationDays', expirationDays.toString());
  if (userId) {
    formData.append('userId', userId);
  }

  // Upload with progress tracking
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Track upload progress
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = Math.round((e.loaded / e.total) * 100);
        onProgress(progress);
      }
    });

    // Handle completion
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve(response);
        } catch (error) {
          reject(new Error('Failed to parse upload response'));
        }
      } else {
        try {
          const errorResponse = JSON.parse(xhr.responseText);
          reject(new Error(errorResponse.error || `Upload failed with status ${xhr.status}`));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    });

    // Handle errors
    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload cancelled'));
    });

    // Send request
    xhr.open('POST', '/api/drop/upload');
    xhr.send(formData);
  });
}

export async function getFileInfo(fileId: string): Promise<any> {
  const response = await fetch(`/api/drop/file/${fileId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch file info');
  }
  return response.json();
}

export async function deleteFile(fileId: string): Promise<void> {
  const response = await fetch(`/api/drop/file/${fileId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete file');
  }
}
