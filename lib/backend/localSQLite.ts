import Database from 'better-sqlite3'
import type { DatabaseBackend, Topic, Source, Article, Digest } from './types'

export class LocalSQLiteBackend implements DatabaseBackend {
  private db: Database.Database
  private dbPath: string

  constructor(dbPath: string = './feedflow.db') {
    this.dbPath = dbPath
    this.db = new Database(dbPath)
  }

  async initialize(): Promise<void> {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `)

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sources (
        id TEXT PRIMARY KEY,
        topic_id TEXT NOT NULL,
        url TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('rss', 'web')),
        name TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
      )
    `)

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY,
        source_id TEXT NOT NULL,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        summary TEXT,
        published_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE
      )
    `)

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS digests (
        id TEXT PRIMARY KEY,
        topic_id TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        period TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'monthly')),
        generated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
      )
    `)

    // Enable foreign keys
    this.db.exec('PRAGMA foreign_keys = ON')
  }

  async close(): Promise<void> {
    this.db.close()
  }

  // Topics
  async listTopics(): Promise<Topic[]> {
    const stmt = this.db.prepare('SELECT * FROM topics ORDER BY created_at DESC')
    return stmt.all() as Topic[]
  }

  async getTopic(id: string): Promise<Topic | null> {
    const stmt = this.db.prepare('SELECT * FROM topics WHERE id = ?')
    return stmt.get(id) as Topic | null
  }

  async createTopic(name: string, description: string): Promise<Topic> {
    const id = crypto.randomUUID()
    const stmt = this.db.prepare('INSERT INTO topics (id, name, description) VALUES (?, ?, ?)')
    stmt.run(id, name, description)
    return this.getTopic(id) as Promise<Topic>
  }

  async updateTopic(id: string, name?: string, description?: string): Promise<Topic> {
    if (name) {
      const stmt = this.db.prepare('UPDATE topics SET name = ? WHERE id = ?')
      stmt.run(name, id)
    }
    if (description !== undefined) {
      const stmt = this.db.prepare('UPDATE topics SET description = ? WHERE id = ?')
      stmt.run(description, id)
    }
    return this.getTopic(id) as Promise<Topic>
  }

  async deleteTopic(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM topics WHERE id = ?')
    stmt.run(id)
  }

  // Sources
  async listSources(topicId?: string): Promise<Source[]> {
    let stmt
    if (topicId) {
      stmt = this.db.prepare('SELECT * FROM sources WHERE topic_id = ? ORDER BY created_at DESC')
      return stmt.all(topicId) as Source[]
    }
    stmt = this.db.prepare('SELECT * FROM sources ORDER BY created_at DESC')
    return stmt.all() as Source[]
  }

  async getSource(id: string): Promise<Source | null> {
    const stmt = this.db.prepare('SELECT * FROM sources WHERE id = ?')
    return stmt.get(id) as Source | null
  }

  async createSource(topicId: string, url: string, type: 'rss' | 'web', name: string): Promise<Source> {
    const id = crypto.randomUUID()
    const stmt = this.db.prepare('INSERT INTO sources (id, topic_id, url, type, name) VALUES (?, ?, ?, ?, ?)')
    stmt.run(id, topicId, url, type, name)
    return this.getSource(id) as Promise<Source>
  }

  async updateSource(id: string, url?: string, name?: string): Promise<Source> {
    if (url) {
      const stmt = this.db.prepare('UPDATE sources SET url = ? WHERE id = ?')
      stmt.run(url, id)
    }
    if (name) {
      const stmt = this.db.prepare('UPDATE sources SET name = ? WHERE id = ?')
      stmt.run(name, id)
    }
    return this.getSource(id) as Promise<Source>
  }

  async deleteSource(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM sources WHERE id = ?')
    stmt.run(id)
  }

  // Articles
  async listArticles(sourceId?: string, limit?: number): Promise<Article[]> {
    let sql = 'SELECT * FROM articles ORDER BY published_at DESC'
    const params: any[] = []
    if (sourceId) {
      sql = 'SELECT * FROM articles WHERE source_id = ? ORDER BY published_at DESC'
      params.push(sourceId)
    }
    if (limit) {
      sql += ` LIMIT ${limit}`
    }
    const stmt = this.db.prepare(sql)
    return (stmt.all(...params) as Article[])
  }

  async getArticle(id: string): Promise<Article | null> {
    const stmt = this.db.prepare('SELECT * FROM articles WHERE id = ?')
    return stmt.get(id) as Article | null
  }

  async createArticle(sourceId: string, title: string, url: string, summary: string, publishedAt: string): Promise<Article> {
    const id = crypto.randomUUID()
    const stmt = this.db.prepare('INSERT INTO articles (id, source_id, title, url, summary, published_at) VALUES (?, ?, ?, ?, ?, ?)')
    stmt.run(id, sourceId, title, url, summary, publishedAt)
    return this.getArticle(id) as Promise<Article>
  }

  async deleteArticle(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM articles WHERE id = ?')
    stmt.run(id)
  }

  // Digests
  async listDigests(topicId?: string): Promise<Digest[]> {
    let stmt
    if (topicId) {
      stmt = this.db.prepare('SELECT * FROM digests WHERE topic_id = ? ORDER BY generated_at DESC')
      return stmt.all(topicId) as Digest[]
    }
    stmt = this.db.prepare('SELECT * FROM digests ORDER BY generated_at DESC')
    return stmt.all() as Digest[]
  }

  async getDigest(id: string): Promise<Digest | null> {
    const stmt = this.db.prepare('SELECT * FROM digests WHERE id = ?')
    return stmt.get(id) as Digest | null
  }

  async createDigest(topicId: string, title: string, content: string, period: 'daily' | 'weekly' | 'monthly'): Promise<Digest> {
    const id = crypto.randomUUID()
    const stmt = this.db.prepare('INSERT INTO digests (id, topic_id, title, content, period) VALUES (?, ?, ?, ?, ?)')
    stmt.run(id, topicId, title, content, period)
    return this.getDigest(id) as Promise<Digest>
  }

  async deleteDigest(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM digests WHERE id = ?')
    stmt.run(id)
  }
}
