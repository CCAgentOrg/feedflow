import { createClient } from '@libsql/client'
import type { DatabaseBackend, Topic, Source, Article, Digest } from './types'

export class TursoBackend implements DatabaseBackend {
  private client: ReturnType<typeof createClient>

  constructor(url: string, authToken: string) {
    this.client = createClient({
      url,
      authToken,
    })
  }

  async initialize(): Promise<void> {
    await this.client.execute(`
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `)

    await this.client.execute(`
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

    await this.client.execute(`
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

    await this.client.execute(`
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
  }

  async close(): Promise<void> {
    // Turso client doesn't need explicit closing
  }

  // Topics
  async listTopics(): Promise<Topic[]> {
    const result = await this.client.execute('SELECT * FROM topics ORDER BY created_at DESC')
    return result.rows.map(row => ({
      id: row.id as string,
      name: row.name as string,
      description: (row.description as string) || '',
      created_at: row.created_at as string,
    }))
  }

  async getTopic(id: string): Promise<Topic | null> {
    const result = await this.client.execute({
      sql: 'SELECT * FROM topics WHERE id = ?',
      args: [id]
    })
    if (result.rows.length === 0) return null
    const row = result.rows[0]
    return {
      id: row.id as string,
      name: row.name as string,
      description: (row.description as string) || '',
      created_at: row.created_at as string,
    }
  }

  async createTopic(name: string, description: string): Promise<Topic> {
    const id = crypto.randomUUID()
    await this.client.execute({
      sql: 'INSERT INTO topics (id, name, description) VALUES (?, ?, ?)',
      args: [id, name, description]
    })
    return this.getTopic(id) as Promise<Topic>
  }

  async updateTopic(id: string, name?: string, description?: string): Promise<Topic> {
    if (name) {
      await this.client.execute({
        sql: 'UPDATE topics SET name = ? WHERE id = ?',
        args: [name, id]
      })
    }
    if (description !== undefined) {
      await this.client.execute({
        sql: 'UPDATE topics SET description = ? WHERE id = ?',
        args: [description, id]
      })
    }
    return this.getTopic(id) as Promise<Topic>
  }

  async deleteTopic(id: string): Promise<void> {
    await this.client.execute({
      sql: 'DELETE FROM topics WHERE id = ?',
      args: [id]
    })
  }

  // Sources
  async listSources(topicId?: string): Promise<Source[]> {
    const result = topicId
      ? await this.client.execute({
          sql: 'SELECT * FROM sources WHERE topic_id = ? ORDER BY created_at DESC',
          args: [topicId]
        })
      : await this.client.execute('SELECT * FROM sources ORDER BY created_at DESC')
    return result.rows.map(row => ({
      id: row.id as string,
      topic_id: row.topic_id as string,
      url: row.url as string,
      type: row.type as 'rss' | 'web',
      name: row.name as string,
      created_at: row.created_at as string,
    }))
  }

  async getSource(id: string): Promise<Source | null> {
    const result = await this.client.execute({
      sql: 'SELECT * FROM sources WHERE id = ?',
      args: [id]
    })
    if (result.rows.length === 0) return null
    const row = result.rows[0]
    return {
      id: row.id as string,
      topic_id: row.topic_id as string,
      url: row.url as string,
      type: row.type as 'rss' | 'web',
      name: row.name as string,
      created_at: row.created_at as string,
    }
  }

  async createSource(topicId: string, url: string, type: 'rss' | 'web', name: string): Promise<Source> {
    const id = crypto.randomUUID()
    await this.client.execute({
      sql: 'INSERT INTO sources (id, topic_id, url, type, name) VALUES (?, ?, ?, ?, ?)',
      args: [id, topicId, url, type, name]
    })
    return this.getSource(id) as Promise<Source>
  }

  async updateSource(id: string, url?: string, name?: string): Promise<Source> {
    if (url) {
      await this.client.execute({
        sql: 'UPDATE sources SET url = ? WHERE id = ?',
        args: [url, id]
      })
    }
    if (name) {
      await this.client.execute({
        sql: 'UPDATE sources SET name = ? WHERE id = ?',
        args: [name, id]
      })
    }
    return this.getSource(id) as Promise<Source>
  }

  async deleteSource(id: string): Promise<void> {
    await this.client.execute({
      sql: 'DELETE FROM sources WHERE id = ?',
      args: [id]
    })
  }

  // Articles
  async listArticles(sourceId?: string, limit?: number): Promise<Article[]> {
    let sql = 'SELECT * FROM articles ORDER BY published_at DESC'
    const args: any[] = []
    if (sourceId) {
      sql = 'SELECT * FROM articles WHERE source_id = ? ORDER BY published_at DESC'
      args.push(sourceId)
    }
    if (limit) {
      sql += ` LIMIT ${limit}`
    }
    const result = await this.client.execute(args.length ? { sql, args } : sql)
    return result.rows.map(row => ({
      id: row.id as string,
      source_id: row.source_id as string,
      title: row.title as string,
      url: row.url as string,
      summary: (row.summary as string) || '',
      published_at: row.published_at as string,
      created_at: row.created_at as string,
    }))
  }

  async getArticle(id: string): Promise<Article | null> {
    const result = await this.client.execute({
      sql: 'SELECT * FROM articles WHERE id = ?',
      args: [id]
    })
    if (result.rows.length === 0) return null
    const row = result.rows[0]
    return {
      id: row.id as string,
      source_id: row.source_id as string,
      title: row.title as string,
      url: row.url as string,
      summary: (row.summary as string) || '',
      published_at: row.published_at as string,
      created_at: row.created_at as string,
    }
  }

  async createArticle(sourceId: string, title: string, url: string, summary: string, publishedAt: string): Promise<Article> {
    const id = crypto.randomUUID()
    await this.client.execute({
      sql: 'INSERT INTO articles (id, source_id, title, url, summary, published_at) VALUES (?, ?, ?, ?, ?, ?)',
      args: [id, sourceId, title, url, summary, publishedAt]
    })
    return this.getArticle(id) as Promise<Article>
  }

  async deleteArticle(id: string): Promise<void> {
    await this.client.execute({
      sql: 'DELETE FROM articles WHERE id = ?',
      args: [id]
    })
  }

  // Digests
  async listDigests(topicId?: string): Promise<Digest[]> {
    const result = topicId
      ? await this.client.execute({
          sql: 'SELECT * FROM digests WHERE topic_id = ? ORDER BY generated_at DESC',
          args: [topicId]
        })
      : await this.client.execute('SELECT * FROM digests ORDER BY generated_at DESC')
    return result.rows.map(row => ({
      id: row.id as string,
      topic_id: row.topic_id as string,
      title: row.title as string,
      content: row.content as string,
      period: row.period as 'daily' | 'weekly' | 'monthly',
      generated_at: row.generated_at as string,
    }))
  }

  async getDigest(id: string): Promise<Digest | null> {
    const result = await this.client.execute({
      sql: 'SELECT * FROM digests WHERE id = ?',
      args: [id]
    })
    if (result.rows.length === 0) return null
    const row = result.rows[0]
    return {
      id: row.id as string,
      topic_id: row.topic_id as string,
      title: row.title as string,
      content: row.content as string,
      period: row.period as 'daily' | 'weekly' | 'monthly',
      generated_at: row.generated_at as string,
    }
  }

  async createDigest(topicId: string, title: string, content: string, period: 'daily' | 'weekly' | 'monthly'): Promise<Digest> {
    const id = crypto.randomUUID()
    await this.client.execute({
      sql: 'INSERT INTO digests (id, topic_id, title, content, period) VALUES (?, ?, ?, ?, ?)',
      args: [id, topicId, title, content, period]
    })
    return this.getDigest(id) as Promise<Digest>
  }

  async deleteDigest(id: string): Promise<void> {
    await this.client.execute({
      sql: 'DELETE FROM digests WHERE id = ?',
      args: [id]
    })
  }
}
