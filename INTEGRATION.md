# 🔗 Blurr Drop Integration Guide

## Adding Drop to Your BLURR Platform

### 1. Navigation Integration

Add the Drop navigation item to your sidebar:

```tsx
// app/components/Sidebar.tsx
import DropNavigationItem from '@/blurr-drop/components/NavigationItem';

export default function Sidebar() {
  const pathname = usePathname();
  
  return (
    <nav className="space-y-2">
      {/* Existing nav items */}
      <NavItem href="/fluxx" icon={FluxxIcon}>Fluxx</NavItem>
      
      {/* Add Drop */}
      <DropNavigationItem isActive={pathname === '/drop'} />
      
      {/* Other nav items */}
    </nav>
  );
}
```

### 2. Route Setup

Create the Drop page route:

```tsx
// app/drop/page.tsx
import Drop from '@/blurr-drop/Drop';

export const metadata = {
  title: 'Drop - Upload n\' Go | BLURR',
  description: 'Fast, cosmic file uploader for BLURR',
};

export default function DropPage() {
  return <Drop />;
}
```

### 3. API Routes

Copy API routes to your Next.js app:

```
app/api/drop/
├── upload/
│   └── route.ts
├── share/
│   └── route.ts
└── file/
    └── [fileId]/
        └── route.ts
```

Convert to Next.js 13+ App Router format:

```tsx
// app/api/drop/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { uploadHandler } from '@/blurr-drop/api/drop/upload';

export async function POST(request: NextRequest) {
  return uploadHandler(request);
}
```

### 4. Authentication Integration

Connect to your existing auth system:

```tsx
// blurr-drop/hooks/useAuth.ts
import { useSession } from 'next-auth/react'; // or your auth provider

export function useAuth() {
  const { data: session, status } = useSession();
  
  return {
    user: session?.user ? {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      tier: session.user.tier || 'free',
    } : null,
    loading: status === 'loading',
  };
}
```

### 5. Database Integration

#### Prisma Schema

```prisma
// prisma/schema.prisma
model File {
  id            String    @id @default(cuid())
  name          String
  size          BigInt
  mimeType      String?
  path          String
  userId        String?
  tier          String    @default("free")
  passwordHash  String?
  expiresAt     DateTime?
  lockdown      Boolean   @default(false)
  downloadCount Int       @default(0)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  user          User?     @relation(fields: [userId], references: [id])
  
  @@index([userId])
  @@index([expiresAt])
  @@index([createdAt])
}
```

#### Database Queries

```tsx
// lib/db/files.ts
import { prisma } from '@/lib/prisma';

export async function createFile(data: {
  id: string;
  name: string;
  size: number;
  path: string;
  userId?: string;
  tier: string;
  expiresAt: Date;
}) {
  return prisma.file.create({ data });
}

export async function getFile(id: string) {
  return prisma.file.findUnique({ where: { id } });
}

export async function deleteFile(id: string) {
  return prisma.file.delete({ where: { id } });
}

export async function getUserFiles(userId: string) {
  return prisma.file.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}
```

### 6. Tier Management

Integrate with your existing subscription system:

```tsx
// blurr-drop/hooks/useTier.ts
import { useAuth } from './useAuth';
import { useSubscription } from '@/hooks/useSubscription';

export function useTier() {
  const { user } = useAuth();
  const { subscription } = useSubscription();
  
  // Determine tier from subscription
  const tier = subscription?.plan === 'premium' ? 'paid' : 'free';
  
  const limits = {
    free: {
      maxFileSize: 500, // MB
      maxExpiration: 7, // days
      passwordProtection: false,
      lockdownMode: false,
    },
    paid: {
      maxFileSize: 5000, // MB
      maxExpiration: 365, // days
      passwordProtection: true,
      lockdownMode: true,
    },
  };
  
  return {
    tier,
    limits: limits[tier],
    isPaid: tier === 'paid',
  };
}
```

### 7. Styling Integration

Ensure Tailwind config includes Drop components:

```js
// tailwind.config.js
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './blurr-drop/**/*.{ts,tsx}', // Add this
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          bg: '#020617',
          cyan: '#22d3ee',
          fire: '#fb923c',
        },
      },
    },
  },
};
```

### 8. Middleware (Optional)

Add rate limiting for uploads:

```tsx
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(10, '1 h'), // 10 uploads per hour
});

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/drop/upload')) {
    const ip = request.ip ?? '127.0.0.1';
    const { success } = await ratelimit.limit(ip);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
  }
  
  return NextResponse.next();
}
```

### 9. Analytics Integration

Track Drop usage:

```tsx
// lib/analytics.ts
export function trackUpload(fileId: string, size: number, tier: string) {
  // Your analytics service (Mixpanel, Amplitude, etc.)
  analytics.track('File Uploaded', {
    fileId,
    size,
    tier,
    timestamp: new Date(),
  });
}

export function trackDownload(fileId: string) {
  analytics.track('File Downloaded', {
    fileId,
    timestamp: new Date(),
  });
}
```

### 10. Testing

Create test suite:

```tsx
// __tests__/drop.test.tsx
import { render, screen } from '@testing-library/react';
import Drop from '@/blurr-drop/Drop';

describe('Blurr Drop', () => {
  it('renders upload zone', () => {
    render(<Drop />);
    expect(screen.getByText('Drag & Drop Files')).toBeInTheDocument();
  });
  
  it('shows tier limits', () => {
    render(<Drop />);
    expect(screen.getByText(/Up to \d+MB per file/)).toBeInTheDocument();
  });
});
```

## Quick Start Checklist

- [ ] Copy `blurr-drop/` folder to your project
- [ ] Install dependencies: `npm install @aws-sdk/client-s3 formidable framer-motion`
- [ ] Set up R2 bucket: `blurr-drop-odin`
- [ ] Configure environment variables
- [ ] Add database schema
- [ ] Integrate authentication
- [ ] Add navigation item
- [ ] Create route: `/drop`
- [ ] Deploy API endpoints
- [ ] Test upload/download flow
- [ ] Set up cron job for cleanup
- [ ] Configure subdomain: `drop.blurr.cloud`

## Example Full Integration

```tsx
// app/layout.tsx
import Sidebar from '@/components/Sidebar';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <div className="flex">
          <Sidebar />
          <main className="flex-1">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

// app/drop/page.tsx
import Drop from '@/blurr-drop/Drop';

export default function DropPage() {
  return <Drop />;
}

// components/Sidebar.tsx
import DropNavigationItem from '@/blurr-drop/components/NavigationItem';

export default function Sidebar() {
  return (
    <nav>
      <DropNavigationItem isActive={pathname === '/drop'} />
    </nav>
  );
}
```

## Support

Need help integrating? Contact the BLURR team or check the full documentation.
