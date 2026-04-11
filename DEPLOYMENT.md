# 🚀 Blurr Drop Deployment Guide

## Prerequisites

- Cloudflare R2 account
- Next.js application
- Database (PostgreSQL, MySQL, or MongoDB)
- Domain: `drop.blurr.cloud`

## Step 1: Cloudflare R2 Setup

### Create R2 Bucket

1. Log in to Cloudflare Dashboard
2. Navigate to R2 Object Storage
3. Create bucket: `blurr-drop-odin`
4. Enable public access for specific paths

### Configure CORS

```json
{
  "AllowedOrigins": ["https://drop.blurr.cloud", "https://blurr.cloud"],
  "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
  "AllowedHeaders": ["*"],
  "ExposeHeaders": ["ETag"],
  "MaxAgeSeconds": 3600
}
```

### Generate API Credentials

1. Go to R2 → Manage R2 API Tokens
2. Create API token with:
   - Permissions: Object Read & Write
   - Bucket: `blurr-drop-odin`
3. Save `Access Key ID` and `Secret Access Key`

### Custom Domain (Optional)

1. Connect custom domain: `r2.blurr.cloud`
2. Add CNAME record pointing to R2 bucket
3. Enable HTTPS

## Step 2: Environment Configuration

Create `.env.local` file:

```env
# R2 Configuration
R2_ENDPOINT=https://[account-id].r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_access_key_here
R2_SECRET_ACCESS_KEY=your_secret_key_here
R2_PUBLIC_URL=https://r2.blurr.cloud
R2_BUCKET_NAME=blurr-drop-odin

# Application
NEXT_PUBLIC_DROP_URL=https://drop.blurr.cloud
NEXT_PUBLIC_API_URL=https://api.blurr.cloud

# Database
DATABASE_URL=postgresql://user:password@host:5432/blurr

# Auth
NEXTAUTH_SECRET=generate_random_secret_here
NEXTAUTH_URL=https://drop.blurr.cloud
```

## Step 3: Database Setup

### PostgreSQL Schema

```sql
CREATE TABLE files (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  size BIGINT NOT NULL,
  mime_type VARCHAR(100),
  path VARCHAR(1000) NOT NULL,
  user_id VARCHAR(255),
  tier VARCHAR(10) NOT NULL DEFAULT 'free',
  password_hash VARCHAR(255),
  expires_at TIMESTAMP,
  lockdown BOOLEAN DEFAULT FALSE,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_files_user_id ON files(user_id);
CREATE INDEX idx_files_expires_at ON files(expires_at);
CREATE INDEX idx_files_created_at ON files(created_at);

-- Cleanup expired files (run as cron job)
CREATE OR REPLACE FUNCTION cleanup_expired_files()
RETURNS void AS $$
BEGIN
  DELETE FROM files WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;
```

### MongoDB Schema

```javascript
{
  _id: ObjectId,
  id: String, // unique adjective-adjective-animal
  name: String,
  size: Number,
  mimeType: String,
  path: String,
  userId: String,
  tier: String, // 'free' | 'paid'
  passwordHash: String,
  expiresAt: Date,
  lockdown: Boolean,
  downloadCount: Number,
  createdAt: Date,
  updatedAt: Date
}

// Indexes
db.files.createIndex({ id: 1 }, { unique: true });
db.files.createIndex({ userId: 1 });
db.files.createIndex({ expiresAt: 1 });
db.files.createIndex({ createdAt: -1 });
```

## Step 4: Install Dependencies

```bash
npm install @aws-sdk/client-s3 formidable framer-motion
npm install @radix-ui/react-select @radix-ui/react-switch
npm install lucide-react class-variance-authority
```

## Step 5: Subdomain Configuration

### DNS Setup

Add DNS records for `drop.blurr.cloud`:

```
Type: CNAME
Name: drop
Value: blurr.cloud
Proxy: Enabled (if using Cloudflare)
```

### Next.js Configuration

Update `next.config.js`:

```javascript
module.exports = {
  async rewrites() {
    return [
      {
        source: '/:fileId',
        destination: '/api/drop/file/:fileId',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,DELETE' },
        ],
      },
    ];
  },
};
```

## Step 6: Cron Jobs

### Cleanup Expired Files

Create a cron job to delete expired files:

```bash
# Run daily at 2 AM
0 2 * * * node /path/to/cleanup-expired.js
```

**cleanup-expired.js**:

```javascript
const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');

async function cleanupExpired() {
  // Fetch expired files from database
  const expiredFiles = await db.files.findMany({
    where: { expiresAt: { lt: new Date() } },
  });

  // Delete from R2
  for (const file of expiredFiles) {
    await r2Client.send(new DeleteObjectCommand({
      Bucket: 'blurr-drop-odin',
      Key: file.path,
    }));
  }

  // Delete from database
  await db.files.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });

  console.log(`Cleaned up ${expiredFiles.length} expired files`);
}

cleanupExpired();
```

## Step 7: Deploy

### Vercel Deployment

```bash
vercel --prod
```

### Environment Variables in Vercel

Add all environment variables from `.env.local` to Vercel project settings.

### Custom Domain

1. Add `drop.blurr.cloud` to Vercel domains
2. Configure DNS as instructed
3. Enable HTTPS

## Step 8: Testing

### Test Upload

```bash
curl -X POST https://drop.blurr.cloud/api/drop/upload \
  -F "file=@test.pdf" \
  -F "tier=free"
```

### Test Download

```bash
curl https://drop.blurr.cloud/stellar-cosmic-phoenix.pdf
```

## Monitoring & Analytics

### Track Metrics

- Total uploads per day
- Storage usage per tier
- Download counts
- Popular file types
- User engagement

### Cloudflare Analytics

Enable R2 analytics to monitor:
- Bandwidth usage
- Request counts
- Error rates

## Security Checklist

- ✅ HTTPS enabled
- ✅ CORS configured
- ✅ File size limits enforced
- ✅ MIME type validation
- ✅ Rate limiting on uploads
- ✅ Secure password hashing (bcrypt)
- ✅ Expiration enforcement
- ✅ User authentication

## Troubleshooting

### Upload Fails

- Check R2 credentials
- Verify bucket permissions
- Check file size limits
- Review CORS configuration

### Files Not Accessible

- Verify public access settings
- Check custom domain DNS
- Review R2 bucket policies

### Slow Uploads

- Enable multipart uploads for large files
- Use Cloudflare CDN
- Optimize network routing

## Cost Estimation

### Cloudflare R2 Pricing

- Storage: $0.015/GB/month
- Class A Operations (writes): $4.50/million
- Class B Operations (reads): $0.36/million
- No egress fees!

### Example Monthly Cost

- 1TB storage: $15
- 1M uploads: $4.50
- 10M downloads: $3.60
- **Total: ~$23/month**

## Support

For issues or questions:
- Documentation: https://docs.blurr.cloud/drop
- Support: support@blurr.cloud
- Discord: https://discord.gg/blurr
