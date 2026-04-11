import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { fileId } = req.query;

  if (req.method === 'GET') {
    try {
      // Fetch file metadata from database
      // const file = await db.files.findUnique({ where: { id: fileId as string } });

      // Mock response for now
      const file = {
        id: fileId,
        name: 'example-file.pdf',
        size: 1024000,
        url: `https://r2.blurr.cloud/drop/public/${fileId}`,
        shareUrl: `https://drop.blurr.cloud/${fileId}`,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        hasPassword: false,
        isLocked: false,
      };

      if (!file) {
        return res.status(404).json({ error: 'File not found' });
      }

      return res.status(200).json(file);
    } catch (error) {
      console.error('Share fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch file' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { password, expiration, lockdown } = req.body;

      // Update file settings in database
      // await db.files.update({
      //   where: { id: fileId as string },
      //   data: { password, expiration, lockdown },
      // });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Share update error:', error);
      return res.status(500).json({ error: 'Failed to update settings' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
