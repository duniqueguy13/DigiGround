# 🏗️ Blurr Drop Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                     (drop.blurr.cloud)                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Drop.tsx   │  │ UploadZone   │  │  ShareLink   │         │
│  │  (Main Page) │→ │  (Upload UI) │→ │ (Share Page) │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│         │                  │                  │                 │
│         └──────────────────┼──────────────────┘                 │
│                            ▼                                     │
│                   ┌─────────────────┐                           │
│                   │  React Hooks    │                           │
│                   │  - useAuth      │                           │
│                   │  - useTier      │                           │
│                   └─────────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ POST /upload │  │ GET /file/:id│  │DELETE /file  │         │
│  │              │  │              │  │              │         │
│  │ - Validate   │  │ - Fetch meta │  │ - Remove R2  │         │
│  │ - Generate ID│  │ - Check auth │  │ - Delete DB  │         │
│  │ - Upload R2  │  │ - Return URL │  │              │         │
│  │ - Save DB    │  │              │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
                    │                        │
                    ▼                        ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│   CLOUDFLARE R2          │  │      DATABASE            │
│   (blurr-drop-odin)      │  │                          │
│                          │  │  ┌────────────────────┐  │
│  /drop/                  │  │  │  files table       │  │
│    ├── public/           │  │  │  - id              │  │
│    │   └── {fileId}      │  │  │  - name            │  │
│    └── {userId}/         │  │  │  - size            │  │
│        └── {fileId}      │  │  │  - path            │  │
│                          │  │  │  - userId          │  │
│                          │  │  │  - tier            │  │
│                          │  │  │  - expiresAt       │  │
│                          │  │  └────────────────────┘  │
└──────────────────────────┘  └──────────────────────────┘
```

## Data Flow

### Upload Flow

```
1. User drags file
   │
   ▼
2. UploadZone validates
   │ - Check file size
   │ - Check tier limits
   │ - Generate preview
   ▼
3. POST /api/drop/upload
   │ - Parse multipart form
   │ - Validate tier
   │ - Generate unique ID (adjective-adjective-animal)
   ▼
4. Upload to R2
   │ - Path: /drop/{userId}/{fileId}
   │ - Metadata: name, size, tier, uploadedAt
   ▼
5. Save to Database
   │ - Store file metadata
   │ - Set expiration
   ▼
6. Return Response
   │ {
   │   id: "stellar-cosmic-phoenix",
   │   shareUrl: "https://drop.blurr.cloud/stellar-cosmic-phoenix.pdf"
   │ }
   ▼
7. Show ShareLink
   │ - Display URL
   │ - Copy button
   │ - Settings
```

### Download Flow

```
1. User visits share URL
   │ https://drop.blurr.cloud/stellar-cosmic-phoenix.pdf
   ▼
2. GET /api/drop/file/:fileId
   │ - Fetch from database
   │ - Check expiration
   │ - Verify password (if set)
   ▼
3. Return file metadata
   │ {
   │   url: "https://r2.blurr.cloud/drop/user123/stellar-cosmic-phoenix.pdf",
   │   hasPassword: false,
   │   isLocked: false
   │ }
   ▼
4. Redirect to R2 URL
   │ - Direct download
   │ - Or view in browser (if lockdown)
   ▼
5. Increment download count
```

## Component Architecture

```
Drop.tsx (Main Container)
│
├── Header
│   ├── Title with animations
│   ├── Tier badge
│   └── Cosmic background
│
├── UploadZone (Conditional)
│   ├── Drag & Drop Area
│   │   ├── Glow effects
│   │   ├── Particle animations
│   │   └── File input
│   │
│   └── File List
│       ├── Progress bars
│       ├── Thumbnails
│       └── Status icons
│
├── ShareLink (Conditional)
│   ├── File Info Card
│   ├── Share URL Input
│   ├── Copy Button
│   ├── Download Button
│   │
│   ├── Settings
│   │   ├── Expiration selector
│   │   ├── Password input (paid)
│   │   └── Lockdown toggle (paid)
│   │
│   └── Premium Upsell (free tier)
│
└── Recent Uploads Grid
```

## State Management

```typescript
// Drop.tsx state
{
  uploadedFiles: UploadedFile[],
  showShareLink: boolean,
  currentFile: UploadedFile | null
}

// UploadZone.tsx state
{
  isDragging: boolean,
  files: FileWithProgress[]
}

// FileWithProgress
{
  file: File,
  progress: number,
  status: 'pending' | 'uploading' | 'success' | 'error',
  error?: string,
  preview?: string,
  id: string
}
```

## Security Layers

```
┌─────────────────────────────────────────┐
│  1. Client-Side Validation              │
│     - File size check                   │
│     - MIME type validation              │
│     - Tier limit enforcement            │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  2. API Validation                      │
│     - Re-validate file size             │
│     - Check authentication              │
│     - Verify tier permissions           │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  3. Storage Security                    │
│     - Unique file IDs                   │
│     - User-scoped paths                 │
│     - CORS restrictions                 │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  4. Access Control                      │
│     - Password protection (paid)        │
│     - Expiration enforcement            │
│     - Lockdown mode (paid)              │
└─────────────────────────────────────────┘
```

## Tier System

```
FREE TIER
├── Max file size: 500 MB
├── Expiration: 7 days max
├── Password: ❌ Locked
├── Lockdown: ❌ Locked
└── Storage path: /drop/public/

PAID TIER
├── Max file size: 5 GB
├── Expiration: 365 days max
├── Password: ✅ Enabled
├── Lockdown: ✅ Enabled
└── Storage path: /drop/{userId}/
```

## Naming Convention

```
Format: adjective-adjective-animal

Examples:
- stellar-cosmic-phoenix
- quantum-blazing-dragon
- nebula-radiant-falcon
- galactic-electric-wolf

Generation:
1. Pick random adjective #1
2. Pick random adjective #2 (different from #1)
3. Pick random animal
4. Combine with hyphens
5. Ensure uniqueness in database
```

## Performance Optimizations

```
1. Frontend
   ├── Lazy load components
   ├── Debounce file validation
   ├── Optimize animations (GPU acceleration)
   └── Image thumbnail compression

2. Backend
   ├── Streaming uploads (multipart)
   ├── Parallel R2 operations
   ├── Database connection pooling
   └── Caching file metadata

3. Storage
   ├── R2 CDN integration
   ├── Multipart uploads for large files
   ├── Compression for text files
   └── Lazy deletion (mark + cleanup job)

4. Network
   ├── CORS optimization
   ├── HTTP/2 support
   ├── Gzip compression
   └── Cloudflare caching
```

## Monitoring Points

```
1. Upload Success Rate
   - Track failed uploads
   - Monitor error types
   - Alert on high failure rate

2. Storage Usage
   - Total bytes stored
   - Files per tier
   - Growth rate

3. Performance Metrics
   - Upload speed
   - Download speed
   - API response times

4. User Engagement
   - Daily active users
   - Files uploaded per user
   - Share link clicks
```

## Scalability Considerations

```
Current: Single R2 bucket
├── Handles: ~1M files
├── Storage: Unlimited (R2)
└── Bandwidth: Unlimited egress

Future: Multi-region
├── R2 buckets per region
├── Database sharding by userId
├── CDN for static assets
└── Load balancing
```

## Error Handling

```
Upload Errors
├── File too large → Show tier limit
├── Network failure → Retry with exponential backoff
├── R2 error → Log and notify user
└── Database error → Rollback R2 upload

Download Errors
├── File not found → 404 page
├── File expired → Show expiration message
├── Wrong password → Prompt retry
└── Lockdown mode → Show view-only
```

## Cron Jobs

```
Daily (2 AM)
├── Cleanup expired files
│   ├── Query: expiresAt < NOW()
│   ├── Delete from R2
│   └── Delete from database
│
└── Generate usage reports
    ├── Total uploads
    ├── Storage by tier
    └── Popular file types

Weekly
└── Backup database
    └── Export file metadata
```

## Tech Stack Summary

```
Frontend
├── React 18
├── TypeScript
├── Tailwind CSS
├── Framer Motion
├── shadcn/ui
└── Lucide Icons

Backend
├── Next.js 14 API Routes
├── Formidable (multipart parsing)
└── AWS SDK (R2 client)

Storage
├── Cloudflare R2
└── PostgreSQL / MongoDB

Infrastructure
├── Vercel (hosting)
├── Cloudflare (CDN + R2)
└── Cron jobs (cleanup)
```
