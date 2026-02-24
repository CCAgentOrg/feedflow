'use client'

import { useState, useEffect } from 'react'
import { Plus, BookOpen, FileText, Settings, RefreshCw, Database } from 'lucide-react'
import { initBackend, getBackend } from '@/lib/backend/factory'
import type { Topic, Source, Article, Digest } from '@/lib/backend/types'

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'topics' | 'digests' | 'settings'>('topics')
  const [topics, setTopics] = useState<Topic[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [digests, setDigests] = useState<Digest[]>([])
  const [loading, setLoading] = useState(true)
  const [backendType, setBackendType] = useState<string>('local-storage')

  useEffect(() => {
    loadData()
    setBackendType(localStorage.getItem('feedflow_backend') || 'local-storage')
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      await initBackend()
      const backend = getBackend()
      const [topicsData, sourcesData, digestsData] = await Promise.all([
        backend.listTopics(),
        backend.listSources(),
        backend.listDigests(),
      ])
      setTopics(topicsData)
      setSources(sourcesData)
      setDigests(digestsData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTopic = async () => {
    const name = prompt('Enter topic name:')
    if (!name) return
    const description = prompt('Enter description:') || ''

    try {
      const backend = getBackend()
      await backend.createTopic(name, description)
      await loadData()
    } catch (error) {
      console.error('Failed to create topic:', error)
      alert('Failed to create topic')
    }
  }

  const handleDeleteTopic = async (id: string) => {
    if (!confirm('Delete this topic and all its data?')) return
    try {
      const backend = getBackend()
      await backend.deleteTopic(id)
      await loadData()
    } catch (error) {
      console.error('Failed to delete topic:', error)
      alert('Failed to delete topic')
    }
  }

  const handleCreateDigest = async () => {
    if (topics.length === 0) {
      alert('Create a topic first')
      return
    }

    const topic = prompt('Enter topic name:')
    if (!topic) return

    const period = prompt('Enter period (daily/weekly/monthly):', 'weekly') as 'daily' | 'weekly' | 'monthly'
    if (!period || !['daily', 'weekly', 'monthly'].includes(period)) {
      alert('Invalid period')
      return
    }

    const title = prompt('Enter digest title:') || `${topic} ${period} digest`

    try {
      const backend = getBackend()
      await backend.createDigest(
        topics.find((t) => t.name.toLowerCase() === topic.toLowerCase())?.id || topics[0].id,
        title,
        'Sample digest content...',
        period
      )
      await loadData()
    } catch (error) {
      console.error('Failed to create digest:', error)
      alert('Failed to create digest')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              FeedFlow
            </h1>
          </div>
          <button
            onClick={loadData}
            className="btn btn-secondary flex items-center gap-2"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('topics')}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === 'topics'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Topics
            </button>
            <button
              onClick={() => setActiveTab('digests')}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === 'digests'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Digests
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                activeTab === 'settings'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Settings
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'topics' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Topics</h2>
                <p className="text-gray-600">Manage your news topics and sources</p>
              </div>
              <button onClick={handleCreateTopic} className="btn btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" />
                New Topic
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="w-8 h-8 mx-auto animate-spin text-gray-400" />
                <p className="mt-4 text-gray-600">Loading...</p>
              </div>
            ) : topics.length === 0 ? (
              <div className="text-center py-16 card">
                <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No topics yet</h3>
                <p className="text-gray-600 mb-6">Create your first topic to start tracking news</p>
                <button onClick={handleCreateTopic} className="btn btn-primary">
                  Create Topic
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {topics.map((topic) => {
                  const topicSources = sources.filter((s) => s.topic_id === topic.id)
                  return (
                    <div key={topic.id} className="card p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{topic.name}</h3>
                          <p className="text-gray-600 mt-1">{topic.description || 'No description'}</p>
                          <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              {topicSources.length} sources
                            </span>
                            <span>Created {new Date(topic.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteTopic(topic.id)}
                          className="btn btn-danger text-sm py-1 px-3"
                        >
                          Delete
                        </button>
                      </div>
                      {topicSources.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-2">Sources:</p>
                          <div className="flex flex-wrap gap-2">
                            {topicSources.map((source) => (
                              <span
                                key={source.id}
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                              >
                                {source.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'digests' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Digests</h2>
                <p className="text-gray-600">Generated topic summaries</p>
              </div>
              <button onClick={handleCreateDigest} className="btn btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Generate Digest
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="w-8 h-8 mx-auto animate-spin text-gray-400" />
                <p className="mt-4 text-gray-600">Loading...</p>
              </div>
            ) : digests.length === 0 ? (
              <div className="text-center py-16 card">
                <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No digests yet</h3>
                <p className="text-gray-600">Generate your first digest to see summaries</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {digests.map((digest) => (
                  <div key={digest.id} className="card p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium mb-2">
                          {digest.period}
                        </span>
                        <h3 className="text-lg font-semibold text-gray-900">{digest.title}</h3>
                        <p className="text-gray-600 mt-2 line-clamp-2">{digest.content}</p>
                        <p className="text-sm text-gray-500 mt-4">
                          Generated {new Date(digest.generated_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>

            <div className="card p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-900">Backend Configuration</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Backend Type</label>
                  <select
                    value={backendType}
                    onChange={(e) => {
                      const value = e.target.value
                      setBackendType(value)
                      localStorage.setItem('feedflow_backend', value)
                    }}
                    className="w-full input"
                  >
                    <option value="local-storage">Local Storage (Browser)</option>
                    <option value="local-sqlite">Local SQLite (Server)</option>
                    <option value="turso">Turso (Cloud)</option>
                  </select>
                </div>

                {backendType === 'turso' && (
                  <div className="space-y-4 pt-4 border-t border-gray-200">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Turso Database URL</label>
                      <input
                        type="text"
                        defaultValue={process.env.TURSO_DATABASE_URL || ''}
                        placeholder="libsql://..."
                        className="w-full input"
                      />
                      <p className="text-xs text-gray-500 mt-1">Set as TURSO_DATABASE_URL environment variable</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Turso Auth Token</label>
                      <input
                        type="password"
                        defaultValue={process.env.TURSO_AUTH_TOKEN || ''}
                        placeholder="ey..."
                        className="w-full input"
                      />
                      <p className="text-xs text-gray-500 mt-1">Set as TURSO_AUTH_TOKEN environment variable</p>
                    </div>
                  </div>
                )}

                {backendType === 'local-sqlite' && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Local SQLite requires a server environment. Data is stored in ./feedflow.db
                    </p>
                  </div>
                )}

                {backendType === 'local-storage' && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Data is stored in your browser. No server required. Perfect for testing and personal use.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">About</h3>
              <p className="text-gray-600 text-sm">
                FeedFlow is a Progressive Web App for tracking topics, fetching news from RSS/web sources,
                and generating digests. Works offline with local storage backend.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
