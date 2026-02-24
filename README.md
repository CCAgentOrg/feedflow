# FeedFlow 🌊

A Progressive Web App (PWA) for tracking topics, fetching news from RSS/web sources, and generating digests for WhatsApp or blogs.

![FeedFlow](https://img.shields.io/badge/FeedFlow-PWA-22c55e)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- ✅ **Multi-backend support**: LocalStorage, Local SQLite, or Turso cloud database
- 📱 **PWA Ready**: Installable on mobile and desktop, works offline
- 🎯 **Topic Management**: Create, edit, and delete topics
- 📰 **Source Management**: Add RSS feeds and web sources per topic
- 📄 **Digest Generation**: Create daily, weekly, or monthly digests
- 🚀 **Vercel Ready**: Deploy to Vercel in minutes
- 🌙 **Beautiful UI**: Clean, responsive design with Tailwind CSS

## Backends

| Backend | Use Case | Requires |
|---------|----------|----------|
| **Local Storage** | Browser-only, testing, personal use | Nothing |
| **Local SQLite** | Server-side, development | Node.js runtime |
| **Turso** | Cloud database, production | Turso account (free) |

## Quick Start

```bash
# Clone or navigate to the project
cd feedflow

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Visit http://localhost:3000

## Deployment to Vercel

### Option 1: Local Storage Backend (Easiest)

1. Push your code to GitHub
2. Import project to Vercel
3. Deploy! (No environment variables needed)

### Option 2: Turso Backend (Recommended for Production)

1. **Create Turso Database**:
   ```bash
   # Install Turso CLI
   curl -sSfL https://get.tur.so/install.sh | bash

   # Create database
   turso db create feedflow

   # Get connection URL
   turso db show feedflow --url

   # Create auth token
   turso db tokens create feedflow
   ```

2. **Add Environment Variables in Vercel**:
   - `NEXT_PUBLIC_BACKEND_TYPE=turso`
   - `TURSO_DATABASE_URL=libsql://...`
   - `TURSO_AUTH_TOKEN=...`

3. Deploy!

## Environment Variables

```env
# Backend type: local-storage, local-sqlite, or turso
NEXT_PUBLIC_BACKEND_TYPE=local-storage

# Turso (only for Turso backend)
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-auth-token

# Local SQLite (only for local-sqlite backend)
LOCAL_DB_PATH=./feedflow.db
```

## Project Structure

```
feedflow/
├── app/
│   ├── layout.tsx          # Root layout with PWA config
│   ├── page.tsx            # Main dashboard UI
│   └── globals.css         # Tailwind + custom styles
├── lib/
│   ├── backend/
│   │   ├── types.ts        # Core type definitions
│   │   ├── factory.ts      # Backend factory
│   │   ├── turso.ts        # Turso implementation
│   │   ├── localSQLite.ts  # Local SQLite implementation
│   │   └── localStorage.ts # LocalStorage implementation
│   └── utils.ts            # Utility functions
├── public/
│   ├── manifest.json       # PWA manifest
│   ├── icon.svg            # App icon
│   └── sw.js               # Service worker (generated)
└── package.json
```

## API Backend Interface

All backends implement the `DatabaseBackend` interface:

```typescript
interface DatabaseBackend {
  initialize(): Promise<void>
  close(): Promise<void>

  // Topics
  listTopics(): Promise<Topic[]>
  getTopic(id: string): Promise<Topic | null>
  createTopic(name: string, description: string): Promise<Topic>
  updateTopic(id: string, name?: string, description?: string): Promise<Topic>
  deleteTopic(id: string): Promise<void>

  // Sources
  listSources(topicId?: string): Promise<Source[]>
  createSource(topicId: string, url: string, type: 'rss' | 'web', name: string): Promise<Source>
  deleteSource(id: string): Promise<void>

  // Articles
  listArticles(sourceId?: string, limit?: number): Promise<Article[]>
  createArticle(sourceId: string, title: string, url: string, summary: string, publishedAt: string): Promise<Article>

  // Digests
  listDigests(topicId?: string): Promise<Digest[]>
  createDigest(topicId: string, title: string, content: string, period: 'daily' | 'weekly' | 'monthly'): Promise<Digest>
  deleteDigest(id: string): Promise<void>
}
```

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: Tailwind CSS
- **Language**: TypeScript
- **Databases**:
  - Turso (libSQL) via `@libsql/client`
  - SQLite via `better-sqlite3`
  - LocalStorage via browser API
- **PWA**: `next-pwa`

## License

MIT

## Credits

Built with ❤️ by the FeedFlow team
