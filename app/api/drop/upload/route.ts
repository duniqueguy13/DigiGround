import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { generateAdjectiveAnimalName } from '@/lib/name-generator';

// Disable body parser for file uploads
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Initialize R2 client
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'blurr-drop-odin';

// Tier limits
const TIER_LIMITS = {
  free: {
    maxFileSize: 500 * 1024 * 1024, // 500 MB
    maxExpiration: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  paid: {
    maxFileSize: 5 * 1024 * 1024 * 1024, // 5 GB
    maxExpiration: 365 * 24 * 60 * 60 * 1000, // 1 year
  },
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const tier = (formData.get('tier') as string) || 'free';
    const userId = formData.get('userId') as string | null;
    const expirationDays = parseInt(formData.get('expirationDays') as string) || 7;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file size based on tier
    const maxSize = TIER_LIMITS[tier as 'free' | 'paid'].maxFileSize;
    if (file.size > maxSize) {
      return NextResponse.json({
        error: `File size exceeds ${tier} tier limit of ${maxSize / 1024 / 1024}MB`,
      }, { status: 400 });
    }

    // Generate unique file ID
    const fileId = generateAdjectiveAnimalName();
    const fileExtension = file.name.split('.').pop() || '';
    const fileName = `${fileId}${fileExtension ? `.${fileExtension}` : ''}`;
    const storagePath = userId
      ? `drop/${userId}/${fileName}`
      : `drop/public/${fileName}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // Upload to R2
    const uploadCommand = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: storagePath,
      Body: fileBuffer,
      ContentType: file.type || 'application/octet-stream',
      Metadata: {
        originalName: file.name,
        uploadedBy: userId || 'anonymous',
        tier,
        uploadedAt: new Date().toISOString(),
      },
    });

    await r2Client.send(uploadCommand);

    // Calculate expiration
    const expiresAt = new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000);

    // Build URLs
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${storagePath}`;
    const shareUrl = `${process.env.NEXT_PUBLIC_DROP_URL}/${fileName}`;

    // Return success response
    return NextResponse.json({
      id: fileId,
      name: file.name,
      size: file.size,
      url: publicUrl,
      shareUrl: shareUrl,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { 
        error: 'Upload failed', 
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error 
      },
      { status: 500 }
    );
  }
}
