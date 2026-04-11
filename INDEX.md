# 📚 Blurr Drop - Complete Documentation Index

Welcome to Blurr Drop! This index will guide you to the right documentation.

## 🚀 Getting Started

**New to Blurr Drop?** Start here:

1. **[QUICKSTART.md](./QUICKSTART.md)** - Get running in 5 minutes
2. **[README.md](./README.md)** - Full feature overview
3. **[examples/complete-flow.tsx](./examples/complete-flow.tsx)** - See it in action

## 📖 Documentation

### For Developers

- **[INTEGRATION.md](./INTEGRATION.md)** - Add Drop to your BLURR platform
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System design and data flow
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide

### Configuration

- **[.env.example](./.env.example)** - Environment variables template
- **[package.json](./package.json)** - Dependencies and scripts
- **[tsconfig.json](./tsconfig.json)** - TypeScript configuration
- **[tailwind.config.js](./tailwind.config.js)** - Styling configuration

## 🗂️ File Structure

```
blurr-drop/
│
├── 📄 Core Files
│   ├── Drop.tsx                    # Main page component
│   ├── README.md                   # Feature overview
│   ├── QUICKSTART.md              # 5-minute setup
│   ├── INTEGRATION.md             # Integration guide
│   ├── DEPLOYMENT.md              # Production deployment
│   ├── ARCHITECTURE.md            # System architecture
│   └── INDEX.md                   # This file
│
├── 🎨 Components
│   ├── components/
│   │   ├── UploadZone.tsx         # Drag & drop interface
│   │   ├── ShareLink.tsx          # Share page
│   │   ├── NavigationItem.tsx     # Sidebar nav item
│   │   └── ui/                    # UI primitives
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── switch.tsx
│
├── 🔧 Backend
│   └── api/drop/
│       ├── upload.ts              # File upload endpoint
│       ├── share.ts               # Share settings
│       └── file/[fileId].ts       # File operations
│
├── 📚 Libraries
│   └── lib/
│       ├── r2-upload.ts           # R2 storage client
│       └── name-generator.ts      # Unique ID generator
│
├── 🪝 Hooks
│   └── hooks/
│       ├── useAuth.ts             # Authentication
│       └── useTier.ts             # Tier management
│
├── 📝 Examples
│   └── examples/
│       └── complete-flow.tsx      # Full flow example
│
└── ⚙️ Config
    ├── .env.example               # Environment template
    ├── package.json               # Dependencies
    ├── tsconfig.json              # TypeScript config
    └── tailwind.config.js         # Tailwind config
```

## 🎯 Quick Links by Task

### I want to...

**Install Blurr Drop**
→ [QUICKSTART.md](./QUICKSTART.md)

**Integrate with my app**
→ [INTEGRATION.md](./INTEGRATION.md)

**Deploy to production**
→ [DEPLOYMENT.md](./DEPLOYMENT.md)

**Understand the architecture**
→ [ARCHITECTURE.md](./ARCHITECTURE.md)

**See a working example**
→ [examples/complete-flow.tsx](./examples/complete-flow.tsx)

**Customize the UI**
→ [components/](./components/) + [tailwind.config.js](./tailwind.config.js)

**Modify tier limits**
→ [hooks/useTier.ts](./hooks/useTier.ts)

**Change naming convention**
→ [lib/name-generator.ts](./lib/name-generator.ts)

**Add new API endpoints**
→ [api/drop/](./api/drop/)

**Configure R2 storage**
→ [DEPLOYMENT.md#step-1-cloudflare-r2-setup](./DEPLOYMENT.md)

## 🎨 Key Features

### Upload Experience
- **Drag & Drop**: Intuitive file upload
- **Real-time Progress**: Animated progress bars
- **Multiple Files**: Upload several files at once
- **Preview**: Thumbnail generation for images
- **Validation**: Client & server-side checks

### Sharing
- **Instant Links**: Get shareable URLs immediately
- **Unique Names**: Adjective-adjective-animal format
- **Copy Button**: One-click clipboard copy
- **Direct Download**: Fast file access

### Security & Control
- **Tier-based Limits**: Free vs Paid features
- **Password Protection**: Secure file access (paid)
- **Expiration**: Auto-delete after time
- **Lockdown Mode**: View-only access (paid)

### Design
- **Cosmic Theme**: #020617 bg, #22d3ee cyan, #fb923c fire
- **Animations**: Framer Motion powered
- **Responsive**: Mobile-friendly
- **Accessible**: WCAG compliant

## 🛠️ Tech Stack

**Frontend**
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion
- Lucide Icons

**Backend**
- Next.js 14 API Routes
- AWS SDK (S3 client for R2)
- Formidable (file parsing)

**Storage**
- Cloudflare R2 (blurr-drop-odin)
- PostgreSQL / MongoDB

**Infrastructure**
- Vercel (hosting)
- Cloudflare (CDN)
- Subdomain: drop.blurr.cloud

## 📊 Tier Comparison

| Feature | Free | Paid |
|---------|------|------|
| Max File Size | 500 MB | 5 GB |
| Expiration | 7 days | 365 days |
| Password Protection | ❌ | ✅ |
| Lockdown Mode | ❌ | ✅ |
| Storage Path | /drop/public/ | /drop/{userId}/ |

## 🔗 API Endpoints

```
POST   /api/drop/upload          # Upload file
GET    /api/drop/file/:fileId    # Get file info
DELETE /api/drop/file/:fileId    # Delete file
POST   /api/drop/share           # Update settings
```

## 🎨 Color Scheme

```css
Background:  #020617  /* Cosmic dark */
Dark:        #0c1838  /* Deep space */
Cyan:        #22d3ee  /* Electric blue */
Fire:        #fb923c  /* Cosmic orange */
```

## 📦 Dependencies

```json
{
  "@aws-sdk/client-s3": "^3.540.0",
  "@radix-ui/react-select": "^2.0.0",
  "@radix-ui/react-switch": "^1.0.3",
  "formidable": "^3.5.1",
  "framer-motion": "^11.0.0",
  "lucide-react": "^0.344.0"
}
```

## 🐛 Troubleshooting

**Upload fails?**
→ Check R2 credentials in `.env`
→ Verify bucket permissions
→ Review file size limits

**Files not accessible?**
→ Check R2 public access settings
→ Verify CORS configuration
→ Review custom domain DNS

**Styling issues?**
→ Ensure Tailwind includes `blurr-drop/**/*.tsx`
→ Check for CSS conflicts
→ Verify Framer Motion installation

## 📞 Support

- **Documentation**: You're reading it!
- **Examples**: [examples/](./examples/)
- **Issues**: Check [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting
- **Email**: support@blurr.cloud

## 🎉 What's Next?

1. ✅ Read [QUICKSTART.md](./QUICKSTART.md)
2. ✅ Follow [INTEGRATION.md](./INTEGRATION.md)
3. ✅ Deploy with [DEPLOYMENT.md](./DEPLOYMENT.md)
4. ✅ Customize to your needs
5. ✅ Share your cosmic files! 🚀

---

**Made with 💙 for the BLURR platform**

*Upload n' Go — Share files at cosmic speed*
