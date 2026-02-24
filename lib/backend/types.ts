// Core types for FeedFlow
export interface Topic {
  id: string
  name: string
  description: string
  created_at: string
}

export interface Source {
  id: string
  topic_id: string
  url: string
  type: 'rss' | 'web'
  name: string
  created_at: string
}

export interface Article {
  id: string
  source_id: string
  title: string
  url: string
  summary: string
  published_at: string
  created_at: string
}

export interface Digest {
  id: string
  topic_id: string
  title: string
  content: string
  period: 'daily' | 'weekly' | 'monthly'
  generated_at: string
}

export interface BackendConfig {
  type: 'turso' | 'local-sqlite' | 'local-storage'
  tursoUrl?: string
  tursoAuthToken?: string
  localDbPath?: string
}

export interface DatabaseBackend {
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
  getSource(id: string): Promise<Source | null>
  createSource(topicId: string, url: string, type: 'rss' | 'web', name: string): Promise<Source>
  updateSource(id: string, url?: string, name?: string): Promise<Source>
  deleteSource(id: string): Promise<void>

  // Articles
  listArticles(sourceId?: string, limit?: number): Promise<Article[]>
  getArticle(id: string): Promise<Article | null>
  createArticle(sourceId: string, title: string, url: string, summary: string, publishedAt: string): Promise<Article>
  deleteArticle(id: string): Promise<void>

  // Digests
  listDigests(topicId?: string): Promise<Digest[]>
  getDigest(id: string): Promise<Digest | null>
  createDigest(topicId: string, title: string, content: string, period: 'daily' | 'weekly' | 'monthly'): Promise<Digest>
  deleteDigest(id: string): Promise<void>
}
