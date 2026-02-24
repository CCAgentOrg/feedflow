# FeedFlow Setup Guide

## Installation

Run this in the feedflow directory:

```bash
npm install
```

If npm install times out on the OCI VM, try:

```bash
npm install --prefer-offline --no-audit --no-fund
```

Or install dependencies individually:

```bash
npm install next@latest react@latest react-dom@latest
npm install -D typescript @types/node @types/react @types/react-dom
npm install tailwindcss postcss autoprefixer
npm install @libsql/client
npm install -D better-sqlite3 @types/better-sqlite3
npm install sql.js
npm install lucide-react clsx tailwind-merge
npm install -D eslint eslint-config-next
npm install -D next-pwa
```

## Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Build for Production

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Deploy!

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_BACKEND_TYPE=local-storage
# For Turso:
# TURSO_DATABASE_URL=libsql://...
# TURSO_AUTH_TOKEN=...
```

## PWA Testing

- Install the PWA on mobile: Look for "Add to Home Screen" option
- Desktop: Click the install icon in the address bar
- Offline: After first load, disconnect internet and refresh
