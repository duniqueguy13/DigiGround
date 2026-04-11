# 🧩 Blurr Drop - Component Reference

Complete guide to all components in Blurr Drop.

## Core Components

### Drop.tsx
**Main container component**

```tsx
import Drop from '@/blurr-drop/Drop';

<Drop />
```

**Props**: None (uses hooks internally)

**Features**:
- Manages upload/share state
- Cosmic background with animated stars
- Conditional rendering of UploadZone or ShareLink
- Recent uploads grid

**State**:
```typescript
{
  uploadedFiles: UploadedFile[],
  showShareLink: boolean,
  currentFile: UploadedFile | null
}
```

---

### UploadZone.tsx
**Drag & drop upload interface**

```tsx
import UploadZone from '@/blurr-drop/components/UploadZone';

<UploadZone
  onUploadComplete={(file) => console.log(file)}
  maxFileSize={500}
  tier="free"
  userId="user123"
/>
```

**Props**:
```typescript
{
  onUploadComplete: (file: UploadedFile) => void;
  maxFileSize: number;        // in MB
  tier: 'free' | 'paid';
  userId?: string;
}
```

**Features**:
- Drag & drop zone with glow effects
- File validation (size, type)
- Real-time progress tracking
- Image thumbnail generation
- Multiple file support
- Error handling

**State**:
```typescript
{
  isDragging: boolean,
  files: FileWithProgress[]
}

interface FileWithProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  preview?: string;
  id: string;
}
```

---

### ShareLink.tsx
**Post-upload share interface**

```tsx
import ShareLink from '@/blurr-drop/components/ShareLink';

<ShareLink
  file={{
    id: 'stellar-cosmic-phoenix',
    name: 'document.pdf',
    size: 1024000,
    url: 'https://r2.blurr.cloud/...',
    shareUrl: 'https://drop.blurr.cloud/...'
  }}
  tier="free"
  onNewUpload={() => console.log('New upload')}
/>
```

**Props**:
```typescript
{
  file: {
    id: string;
    name: string;
    size: number;
    url: string;
    shareUrl: string;
  };
  tier: 'free' | 'paid';
  onNewUpload: () => void;
}
```

**Features**:
- Success particle animation
- Shareable link with copy button
- Download button
- Expiration selector
- Password protection (paid tier)
- Lockdown toggle (paid tier)
- Premium upsell for free users

**State**:
```typescript
{
  copied: boolean,
  password: string,
  expiration: string,
  lockdown: boolean,
  showParticles: boolean
}
```

---

### NavigationItem.tsx
**Sidebar navigation component**

```tsx
import DropNavigationItem from '@/blurr-drop/components/NavigationItem';

<DropNavigationItem isActive={pathname === '/drop'} />
```

**Props**:
```typescript
{
  isActive?: boolean;
}
```

**Features**:
- Animated BLURR starry horse icon
- Hover effects
- Active state indicator
- Cosmic color scheme

---

## UI Components

### Button
**Styled button with variants**

```tsx
import { Button } from '@/blurr-drop/components/ui/button';

<Button variant="default">Click me</Button>
<Button variant="outline">Outline</Button>
<Button variant="gradient">Gradient</Button>
<Button variant="ghost">Ghost</Button>
```

**Props**:
```typescript
{
  variant?: 'default' | 'outline' | 'gradient' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  // ...standard button props
}
```

**Variants**:
- `default`: Cyan background (#22d3ee)
- `outline`: Transparent with cyan border
- `gradient`: Cyan to orange gradient
- `ghost`: Transparent with hover effect

---

### Input
**Styled text input**

```tsx
import { Input } from '@/blurr-drop/components/ui/input';

<Input
  type="text"
  placeholder="Enter text"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```

**Props**:
```typescript
{
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: ChangeEvent) => void;
  disabled?: boolean;
  className?: string;
  // ...standard input props
}
```

**Features**:
- Cosmic styling
- Focus ring effect
- Disabled state
- Placeholder styling

---

### Label
**Form label component**

```tsx
import { Label } from '@/blurr-drop/components/ui/label';

<Label htmlFor="input-id">Label Text</Label>
```

**Props**:
```typescript
{
  htmlFor?: string;
  className?: string;
  // ...standard label props
}
```

---

### Select
**Dropdown select component**

```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/blurr-drop/components/ui/select';

<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="1d">1 Day</SelectItem>
    <SelectItem value="7d">7 Days</SelectItem>
    <SelectItem value="30d">30 Days</SelectItem>
  </SelectContent>
</Select>
```

**Features**:
- Radix UI powered
- Cosmic styling
- Keyboard navigation
- Check indicator

---

### Switch
**Toggle switch component**

```tsx
import { Switch } from '@/blurr-drop/components/ui/switch';

<Switch
  checked={enabled}
  onCheckedChange={setEnabled}
  disabled={!isPaid}
/>
```

**Props**:
```typescript
{
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}
```

**Features**:
- Radix UI powered
- Smooth animation
- Cyan active state
- Disabled state

---

## Hooks

### useAuth
**Authentication hook**

```tsx
import { useAuth } from '@/blurr-drop/hooks/useAuth';

function Component() {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not logged in</div>;
  
  return <div>Hello {user.name}</div>;
}
```

**Returns**:
```typescript
{
  user: {
    id: string;
    email: string;
    name: string;
    tier: 'free' | 'paid';
  } | null;
  loading: boolean;
}
```

---

### useTier
**Tier management hook**

```tsx
import { useTier } from '@/blurr-drop/hooks/useTier';

function Component() {
  const { tier, limits, isPaid } = useTier();
  
  return (
    <div>
      <p>Tier: {tier}</p>
      <p>Max file size: {limits.maxFileSize}MB</p>
      {isPaid && <p>Premium features enabled!</p>}
    </div>
  );
}
```

**Returns**:
```typescript
{
  tier: 'free' | 'paid';
  limits: {
    maxFileSize: number;
    maxExpiration: number;
    passwordProtection: boolean;
    lockdownMode: boolean;
  };
  isPaid: boolean;
}
```

---

## Utilities

### uploadToR2
**Upload file to R2 storage**

```tsx
import { uploadToR2 } from '@/blurr-drop/lib/r2-upload';

const result = await uploadToR2({
  file: fileObject,
  userId: 'user123',
  tier: 'free',
  onProgress: (progress) => console.log(`${progress}%`),
});

console.log(result.shareUrl);
```

**Parameters**:
```typescript
{
  file: File;
  userId?: string;
  tier: 'free' | 'paid';
  onProgress?: (progress: number) => void;
}
```

**Returns**:
```typescript
{
  id: string;
  name: string;
  size: number;
  url: string;
  shareUrl: string;
  expiresAt?: string;
}
```

---

### generateAdjectiveAnimalName
**Generate unique file ID**

```tsx
import { generateAdjectiveAnimalName } from '@/blurr-drop/lib/name-generator';

const fileId = generateAdjectiveAnimalName();
// "stellar-cosmic-phoenix"
```

**Returns**: `string` (format: adjective-adjective-animal)

---

### isValidDropName
**Validate file ID format**

```tsx
import { isValidDropName } from '@/blurr-drop/lib/name-generator';

isValidDropName('stellar-cosmic-phoenix'); // true
isValidDropName('invalid-name'); // false
```

**Parameters**: `name: string`  
**Returns**: `boolean`

---

## Animation Components

### Particle Effect
**Success animation particles**

Used in `ShareLink.tsx`:

```tsx
{showParticles && (
  <div className="absolute inset-0 pointer-events-none">
    {[...Array(30)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-2 h-2 rounded-full"
        style={{
          left: '50%',
          top: '50%',
          background: i % 2 === 0 ? '#22d3ee' : '#fb923c',
        }}
        initial={{ scale: 0, x: 0, y: 0 }}
        animate={{
          scale: [0, 1, 0],
          x: (Math.random() - 0.5) * 400,
          y: (Math.random() - 0.5) * 400,
          opacity: [1, 1, 0],
        }}
        transition={{ duration: 1.5, delay: i * 0.02 }}
      />
    ))}
  </div>
)}
```

---

### Animated Stars
**Background cosmic stars**

Used in `Drop.tsx`:

```tsx
<div className="absolute inset-0 overflow-hidden pointer-events-none">
  {[...Array(50)].map((_, i) => (
    <motion.div
      key={i}
      className="absolute w-1 h-1 bg-cyan-400 rounded-full"
      style={{
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
      }}
      animate={{
        opacity: [0.2, 1, 0.2],
        scale: [1, 1.5, 1],
      }}
      transition={{
        duration: 2 + Math.random() * 3,
        repeat: Infinity,
        delay: Math.random() * 2,
      }}
    />
  ))}
</div>
```

---

## Component Composition Examples

### Basic Upload Flow

```tsx
import Drop from '@/blurr-drop/Drop';

function App() {
  return <Drop />;
}
```

### Custom Upload Zone

```tsx
import UploadZone from '@/blurr-drop/components/UploadZone';
import { useTier } from '@/blurr-drop/hooks/useTier';

function CustomUpload() {
  const { tier, limits } = useTier();
  
  return (
    <UploadZone
      onUploadComplete={(file) => {
        console.log('Uploaded:', file);
        // Custom handling
      }}
      maxFileSize={limits.maxFileSize}
      tier={tier}
    />
  );
}
```

### Custom Share Page

```tsx
import ShareLink from '@/blurr-drop/components/ShareLink';

function CustomShare({ file }) {
  return (
    <div className="container">
      <h1>File Uploaded!</h1>
      <ShareLink
        file={file}
        tier="paid"
        onNewUpload={() => router.push('/drop')}
      />
    </div>
  );
}
```

---

## Styling Guide

### Color Classes

```css
/* Backgrounds */
.bg-cosmic-bg      /* #020617 */
.bg-cosmic-dark    /* #0c1838 */
.bg-cosmic-cyan    /* #22d3ee */
.bg-cosmic-fire    /* #fb923c */

/* Text */
.text-cosmic-cyan  /* #22d3ee */
.text-cosmic-fire  /* #fb923c */

/* Borders */
.border-cosmic-cyan  /* #22d3ee */
.border-cosmic-fire  /* #fb923c */
```

### Animation Classes

```css
.animate-spin-slow      /* 20s rotation */
.animate-pulse-glow     /* Opacity pulse */
```

---

## Testing Components

```tsx
import { render, screen } from '@testing-library/react';
import Drop from '@/blurr-drop/Drop';

test('renders upload zone', () => {
  render(<Drop />);
  expect(screen.getByText('Drag & Drop Files')).toBeInTheDocument();
});
```

---

## Accessibility

All components follow WCAG 2.1 AA standards:

- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ Focus indicators
- ✅ ARIA labels
- ✅ Color contrast (4.5:1 minimum)

---

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

**Need more help?** Check [INDEX.md](./INDEX.md) for complete documentation.
