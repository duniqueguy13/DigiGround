# 🚀 Blurr Drop - Standalone App

This is a **complete, ready-to-run** Next.js application with Blurr Drop fully integrated!

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev

# 3. Open your browser
http://localhost:3000
```

That's it! The app is now running in **demo mode**.

## Demo Mode

The app runs in demo mode by default with:
- ✅ Simulated file uploads (no actual R2 storage)
- ✅ Mock user authentication (free tier demo user)
- ✅ All UI features working
- ✅ Animations and interactions
- ✅ Full cosmic experience

**Note**: Files won't actually be stored. This is perfect for testing the UI/UX!

## Production Setup

To use with real R2 storage:

1. **Get R2 Credentials**
   - Sign up for Cloudflare R2
   - Create bucket: `blurr-drop-odin`
   - Generate API credentials

2. **Update Environment**
   ```bash
   # Edit .env.local with your real credentials
   R2_ENDPOINT=https://your-account.r2.cloudflarestorage.com
   R2_ACCESS_KEY_ID=your_actual_key
   R2_SECRET_ACCESS_KEY=your_actual_secret
   ```

3. **Implement Real Upload**
   - Replace demo logic in `app/api/drop/upload/route.ts`
   - Use the code from `api/drop/upload.ts` as reference
   - Add database integration for file metadata

4. **Deploy**
   ```bash
   npm run build
   npm start
   ```

## Project Structure

```
blurr-drop/
├── app/
│   ├── api/drop/          # API routes (demo mode)
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page (Drop component)
├── components/            # UI components
├── lib/                   # Utilities
├── hooks/                 # React hooks
├── Drop.tsx              # Main Drop component
└── package.json          # Dependencies
```

## Features

✨ **Upload Experience**
- Drag & drop interface
- Real-time progress
- Multiple files
- Image previews

🎨 **Cosmic Design**
- Animated stars background
- Cyan/orange accents
- Smooth transitions
- Particle effects

🔒 **Tier System**
- Free tier (500MB, 7 days)
- Paid tier features (locked in demo)
- Upgrade prompts

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linter
```

## Customization

### Change Colors
Edit `tailwind.config.js`:
```js
colors: {
  cosmic: {
    cyan: '#22d3ee',  // Change this
    fire: '#fb923c',  // And this
  }
}
```

### Modify Tier Limits
Edit `hooks/useTier.ts`:
```ts
free: {
  maxFileSize: 500,  // Change MB limit
  maxExpiration: 7,  // Change days
}
```

### Update Naming
Edit `lib/name-generator.ts` to customize the adjective-animal names.

## Documentation

- [QUICKSTART.md](./QUICKSTART.md) - 5-minute setup
- [INTEGRATION.md](./INTEGRATION.md) - Integration guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment
- [COMPONENTS.md](./COMPONENTS.md) - Component reference
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design

## Troubleshooting

**Port already in use?**
```bash
# Next.js will automatically try the next available port
# Or specify a different port:
npm run dev -- -p 3001
```

**Styles not loading?**
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

**TypeScript errors?**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

## Next Steps

1. ✅ Test the demo app
2. ✅ Explore all features
3. ✅ Customize the design
4. ✅ Add real R2 credentials
5. ✅ Deploy to production

## Support

- Check [INDEX.md](./INDEX.md) for all documentation
- Review [SHOWCASE.md](./SHOWCASE.md) for visual guide
- See [CHECKLIST.md](./CHECKLIST.md) for implementation steps

---

**Enjoy your cosmic file uploader!** 🌟✨
