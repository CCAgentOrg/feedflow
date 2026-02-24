import type { DatabaseBackend, Topic, Source, Article, Digest } from './types'

const STORAGE_PREFIX = 'feedflow_'

class Storage {
  private prefix: string

  constructor(prefix: string) {
    this.prefix = prefix
  }

  get(key: string): any {
    if (typeof window === 'undefined') return null
    const data = localStorage.getItem(this.prefix + key)
    return data ? JSON.parse(data) : null
  }

  set(key: string, value: any): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(this.prefix + key, JSON.stringify(value))
  }

  delete(key: string): void {
    if (typeof window === 'undefined') return
    localStorage.removeItem(this.prefix + key)
  }
}

export class LocalStorageBackend implements DatabaseBackend {
  private storage: Storage

  constructor() {
    this.storage = new Storage(STORAGE_PREFIX)
  }

  async initialize(): Promise<void> {
    // Initialize empty arrays if they don't exist
    if (!this.storage.get('topics')) this.storage.set('topics', [])
    if (!this.storage.get('sources')) this.storage.set('sources', [])
    if (!this.storage.get('articles')) this.storage.set('articles', [])
    if (!this.storage.get('digests')) this.storage.set('digests', [])
  }

  async close(): Promise<void> {
    // No-op for localStorage
  }

  // Topics
  async listTopics(): Promise<Topic[]> {
    return this.storage.get('topics') || []
  }

  async getTopic(id: string): Promise<Topic | null> {
    const topics = this.storage.get('topics') || []
    return topics.find((t: Topic) => t.id === id) || null
  }

  async createTopic(name: string, description: string): Promise<Topic> {
    const topic: Topic = {
      id: crypto.randomUUID(),
      name,
      description,
      created_at: new Date().toISOString(),
    }
    const topics = this.storage.get('topics') || []
    topics.push(topic)
    this.storage.set('topics', topics)
    return topic
  }

  async updateTopic(id: string, name?: string, description?: string): Promise<Topic> {
    const topics = this.storage.get('topics') || []
    const index = topics.findIndex((t: Topic) => t.id === id)
    if (index === -1) throw new Error('Topic not found')

    if (name) topics[index].name = name
    if (description !== undefined) topics[index].description = description

    this.storage.set('topics', topics)
    return topics[index]
  }

  async deleteTopic(id: string): Promise<void> {
    const topics = this.storage.get('topics') || []
    this.storage.set('topics', topics.filter((t: Topic) => t.id !== id))
    // Also delete associated sources, articles, and digests
    const sources = this.storage.get('sources') || []
    const filteredSources = sources.filter((s: Source) => s.topic_id !== id)
    this.storage.set('sources', filteredSources)
  }

  // Sources
  async listSources(topicId?: string): Promise<Source[]> {
    const sources = this.storage.get('sources') || []
    if (topicId) {
      return sources.filter((s: Source) => s.topic_id === topicId)
    }
    return sources
  }

  async getSource(id: string): Promise<Source | null> {
    const sources = this.storage.get('sources') || []
    return sources.find((s: Source) => s.id === id) || null
  }

  async createSource(topicId: string, url: string, type: 'rss' | 'web', name: string): Promise<Source> {
    const source: Source = {
      id: crypto.randomUUID(),
      topic_id: topicId,
      url,
      type,
      name,
      created_at: new Date().toISOString(),
    }
    const sources = this.storage.get('sources') || []
    sources.push(source)
    this.storage.set('sources', sources)
    return source
  }

  async updateSource(id: string, url?: string, name?: string): Promise<Source> {
    const sources = this.storage.get('sources') || []
    const index = sources.findIndex((s: Source) => s.id === id)
    if (index === -1) throw new Error('Source not found')

    if (url) sources[index].url = url
    if (name) sources[index].name = name

    this.storage.set('sources', sources)
    return sources[index]
  }

  async deleteSource(id: string): Promise<void> {
    const sources = this.storage.get('sources') || []
    this.storage.set('sources', sources.filter((s: Source) => s.id !== id))
  }

  // Articles
  async listArticles(sourceId?: string, limit?: number): Promise<Article[]> {
    let articles = this.storage.get('articles') || []
    if (sourceId) {
      articles = articles.filter((a: Article) => a.source_id === sourceId)
    }
    articles.sort((a: Article, b: Article) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
    if (limit) {
      articles = articles.slice(0, limit)
    }
    return articles
  }

  async getArticle(id: string): Promise<Article | null> {
    const articles = this.storage.get('articles') || []
    return articles.find((a: Article) => a.id === id) || null
  }

  async createArticle(sourceId: string, title: string, url: string, summary: string, publishedAt: string): Promise<Article> {
    const article: Article = {
      id: crypto.randomUUID(),
      source_id: sourceId,
      title,
      url,
      summary,
      published_at: publishedAt,
      created_at: new Date().toISOString(),
    }
    const articles = this.storage.get('articles') || []
    articles.push(article)
    this.storage.set('articles', articles)
    return article
  }

  async deleteArticle(id: string): Promise<void> {
    const articles = this.storage.get('articles') || []
    this.storage.set('articles', articles.filter((a: Article) => a.id !== id))
  }

  // Digests
  async listDigests(topicId?: string): Promise<Digest[]> {
    let digests = this.storage.get('digests') || []
    if (topicId) {
      digests = digests.filter((d: Digest) => d.topic_id === topicId)
    }
    digests.sort((a: Digest, b: Digest) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime())
    return digests
  }

  async getDigest(id: string): Promise<Digest | null> {
    const digests = this.storage.get('digests') || []
    return digests.find((d: Digest) => d.id === id) || null
  }

  async createDigest(topicId: string, title: string, content: string, period: 'daily' | 'weekly' | 'monthly'): Promise<Digest> {
    const digest: Digest = {
      id: crypto.randomUUID(),
      topic_id: topicId,
      title,
      content,
      period,
      generated_at: new Date().toISOString(),
    }
    const digests = this.storage.get('digests') || []
    digests.push(digest)
    this.storage.set('digests', digests)
    return digest
  }

  async deleteDigest(id: string): Promise<void> {
    const digests = this.storage.get('digests') || []
    this.storage.set('digests', digests.filter((d: Digest) => d.id !== id))
  }
}
