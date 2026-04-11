import { NextApiRequest, NextApiResponse } from 'next';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import formidable from 'formidable';
import fs from 'fs';
import { generateAdjectiveAnimalName } from '@/lib/name-generator';

// Disable body parser for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

// Initialize R2 client
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = 'blurr-drop-odin';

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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Parse form data
    const form = formidable({
      maxFileSize: TIER_LIMITS.paid.maxFileSize,
    });

    const [fields, files] = await form.parse(req);
    
    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    const tier = (Array.isArray(fields.tier) ? fields.tier[0] : fields.tier) as 'free' | 'paid';
    const userId = Array.isArray(fields.userId) ? fields.userId[0] : fields.userId;

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Validate file size based on tier
    const maxSize = TIER_LIMITS[tier].maxFileSize;
    if (file.size > maxSize) {
      return res.status(400).json({
        error: `File size exceeds ${tier} tier limit of ${maxSize / 1024 / 1024}MB`,
      });
    }

    // Generate unique file ID
    const fileId = generateAdjectiveAnimalName();
    const fileExtension = file.originalFilename?.split('.').pop() || '';
    const storagePath = userId
      ? `drop/${userId}/${fileId}.${fileExtension}`
      : `drop/public/${fileId}.${fileExtension}`;

    // Read file buffer
    const fileBuffer = fs.readFileSync(file.filepath);

    // Upload to R2
    const uploadCommand = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: storagePath,
      Body: fileBuffer,
      ContentType: file.mimetype || 'application/octet-stream',
      Metadata: {
        originalName: file.originalFilename || 'unknown',
        uploadedBy: userId || 'anonymous',
        tier,
        uploadedAt: new Date().toISOString(),
      },
    });

    await r2Client.send(uploadCommand);

    // Clean up temp file
    fs.unlinkSync(file.filepath);

    // Calculate expiration
    const expiresAt = new Date(Date.now() + TIER_LIMITS[tier].maxExpiration);

    // Store metadata in database (implement your DB logic here)
    // await db.files.create({
    //   id: fileId,
    //   name: file.originalFilename,
    //   size: file.size,
    //   path: storagePath,
    //   userId,
    //   tier,
    //   expiresAt,
    // });

    // Return success response
    return res.status(200).json({
      id: fileId,
      name: file.originalFilename,
      size: file.size,
      url: `${process.env.R2_PUBLIC_URL}/${storagePath}`,
      shareUrl: `https://drop.blurr.cloud/${fileId}${fileExtension ? `.${fileExtension}` : ''}`,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({
      error: 'Upload failed',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
