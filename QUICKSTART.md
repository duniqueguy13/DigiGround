# ⚡ Blurr Drop - Quick Start

Get Blurr Drop running in 5 minutes!

## 1. Install Dependencies (1 min)

```bash
cd blurr-drop
npm install
```

## 2. Configure R2 (2 min)

Create `.env.local`:

```env
R2_ENDPOINT=https://your-account.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_key_here
R2_SECRET_ACCESS_KEY=your_secret_here
R2_PUBLIC_URL=https://r2.blurr.cloud
R2_BUCKET_NAME=blurr-drop-odin
```

## 3. Set Up Database (1 min)

```sql
CREATE TABLE files (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  size BIGINT NOT NULL,
  path VARCHAR(1000) NOT NULL,
  user_id VARCHAR(255),
  tier VARCHAR(10) DEFAULT 'free',
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 4. Add to Your App (1 min)

```tsx
// app/drop/page.tsx
import Drop from '@/blurr-drop/Drop';

export default function DropPage() {
  return <Drop />;
}
```

## 5. Test It! (30 sec)

```bash
npm run dev
```

Visit: `http://localhost:3000/drop`

Drag a file → Upload → Get shareable link! 🚀

---

## What You Get

✅ Drag & drop file uploads  
✅ Real-time progress tracking  
✅ Instant shareable links  
✅ Cosmic animations  
✅ Tier-based limits  
✅ Password protection (paid)  
✅ Expiration settings  
✅ R2 storage integration  

## File Structure

```
blurr-drop/
├── Drop.tsx              # Main page
├── components/
│   ├── UploadZone.tsx   # Upload interface
│   └── ShareLink.tsx    # Share page
├── api/drop/            # Backend endpoints
├── lib/                 # Utilities
└── hooks/               # React hooks
```

## Next Steps

- [Full Documentation](./README.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Integration Guide](./INTEGRATION.md)

## Need Help?

- Check [examples/complete-flow.tsx](./examples/complete-flow.tsx)
- Read the [README](./README.md)
- Contact: support@blurr.cloud

---

**That's it!** You now have a cosmic file uploader running. 🌟
