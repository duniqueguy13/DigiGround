# 🚀 Blurr Drop

**Upload n' Go** — A cosmic, premium file uploader for the BLURR platform.

## Features

### Core Functionality
- **Drag & Drop Upload**: Beautiful, animated upload zone with real-time progress
- **Multiple Files**: Upload multiple files simultaneously
- **File Preview**: Automatic thumbnail generation for images
- **Instant Sharing**: Get shareable links immediately after upload
- **Adjective-Animal Naming**: Unique, memorable URLs like `stellar-cosmic-phoenix.pdf`

### Tier-Based Features

#### Free Tier
- ✅ Up to 500 MB per file
- ✅ 7-day expiration
- ✅ Basic sharing
- ✅ Direct downloads

#### Paid Tier
- ✅ Up to 5 GB per file
- ✅ Up to 1-year expiration
- ✅ Password/PIN protection
- ✅ Lockdown mode (view-only)
- ✅ Extended storage

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Animations**: Framer Motion
- **Storage**: Cloudflare R2 (`blurr-drop-odin` bucket)
- **API**: Next.js API routes
- **Subdomain**: `drop.blurr.cloud`

## File Structure

```
blurr-drop/
├── Drop.tsx                    # Main page component
├── components/
│   ├── UploadZone.tsx         # Drag & drop upload interface
│   └── ShareLink.tsx          # Post-upload share page
├── lib/
│   ├── r2-upload.ts           # R2 storage integration
│   └── name-generator.ts      # Adjective-animal name generator
├── api/
│   └── drop/
│       ├── upload.ts          # File upload endpoint
│       ├── share.ts           # Share settings endpoint
│       └── file/[fileId].ts   # File operations (get/delete)
└── hooks/
    ├── useAuth.ts             # Authentication hook
    └── useTier.ts             # Tier management hook
```

## Setup

### Environment Variables

```env
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_PUBLIC_URL=https://r2.blurr.cloud
```

### R2 Bucket Configuration

1. Create bucket: `blurr-drop-odin`
2. Set up CORS policy:
```json
{
  "AllowedOrigins": ["https://drop.blurr.cloud"],
  "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
  "AllowedHeaders": ["*"],
  "MaxAgeSeconds": 3600
}
```

3. Configure public access for `/drop/public/*`

### Installation

```bash
npm install @aws-sdk/client-s3 formidable framer-motion
```

## Usage

### Basic Upload

```tsx
import Drop from '@/blurr-drop/Drop';

function App() {
  return <Drop />;
}
```

### Navigation Integration

Add to your sidebar navigation:

```tsx
{
  name: 'Drop',
  href: '/drop',
  icon: StarryHorseIcon, // Blue/orange BLURR logo
}
```

## API Endpoints

### POST `/api/drop/upload`
Upload a file to R2 storage.

**Request**: `multipart/form-data`
- `file`: File to upload
- `tier`: User tier ('free' | 'paid')
- `userId`: Optional user ID

**Response**:
```json
{
  "id": "stellar-cosmic-phoenix",
  "name": "document.pdf",
  "size": 1024000,
  "url": "https://r2.blurr.cloud/drop/user123/stellar-cosmic-phoenix.pdf",
  "shareUrl": "https://drop.blurr.cloud/stellar-cosmic-phoenix.pdf",
  "expiresAt": "2026-04-16T00:00:00.000Z"
}
```

### GET `/api/drop/file/[fileId]`
Get file metadata.

### DELETE `/api/drop/file/[fileId]`
Delete a file.

### POST `/api/drop/share`
Update share settings (password, expiration, lockdown).

## Design System

### Colors
- Background: `#020617`
- Cyan Accent: `#22d3ee`
- Fire Accent: `#fb923c`
- Gradients: Cyan → Orange

### Animations
- Particle effects on successful upload
- Glowing borders on drag-over
- Smooth transitions with Framer Motion
- Rotating cosmic icons

### Typography
- Headers: Bold, gradient text
- Body: Clean, readable gray tones
- Monospace for share links

## Security

- File size validation per tier
- MIME type checking
- Secure R2 credentials
- Optional password protection (paid tier)
- Expiration enforcement

## Future Enhancements

- [ ] Batch download for multiple files
- [ ] File preview in browser
- [ ] Analytics dashboard
- [ ] Custom expiration dates
- [ ] QR code generation for shares
- [ ] Email notifications
- [ ] API key access for developers

## License

Part of the BLURR platform. All rights reserved.
