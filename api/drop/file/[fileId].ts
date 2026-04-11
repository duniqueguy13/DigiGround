import { NextApiRequest, NextApiResponse } from 'next';
import { S3Client, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = 'blurr-drop-odin';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { fileId } = req.query;

  if (!fileId || typeof fileId !== 'string') {
    return res.status(400).json({ error: 'Invalid file ID' });
  }

  // GET - Retrieve file info
  if (req.method === 'GET') {
    try {
      // Fetch from database
      // const file = await db.files.findUnique({ where: { id: fileId } });

      // Mock response
      const file = {
        id: fileId,
        name: 'example-file.pdf',
        size: 1024000,
        url: `https://r2.blurr.cloud/drop/public/${fileId}`,
        shareUrl: `https://drop.blurr.cloud/${fileId}`,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };

      if (!file) {
        return res.status(404).json({ error: 'File not found' });
      }

      return res.status(200).json(file);
    } catch (error) {
      console.error('File fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch file' });
    }
  }

  // DELETE - Remove file
  if (req.method === 'DELETE') {
    try {
      // Get file path from database
      // const file = await db.files.findUnique({ where: { id: fileId } });
      // if (!file) return res.status(404).json({ error: 'File not found' });

      // Mock path
      const filePath = `drop/public/${fileId}`;

      // Delete from R2
      const deleteCommand = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: filePath,
      });

      await r2Client.send(deleteCommand);

      // Delete from database
      // await db.files.delete({ where: { id: fileId } });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('File delete error:', error);
      return res.status(500).json({ error: 'Failed to delete file' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
