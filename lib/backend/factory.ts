import { TursoBackend } from './turso'
import { LocalStorageBackend } from './localStorage'
import { LocalSQLiteBackend } from './localSQLite'
import type { DatabaseBackend, BackendConfig } from './types'

export function createBackend(config: BackendConfig): DatabaseBackend {
  switch (config.type) {
    case 'turso':
      if (!config.tursoUrl || !config.tursoAuthToken) {
        throw new Error('Turso requires tursoUrl and tursoAuthToken')
      }
      return new TursoBackend(config.tursoUrl, config.tursoAuthToken)

    case 'local-sqlite':
      return new LocalSQLiteBackend(config.localDbPath)

    case 'local-storage':
      return new LocalStorageBackend()

    default:
      throw new Error(`Unknown backend type: ${(config as any).type}`)
  }
}

// Singleton instance for the app
let backendInstance: DatabaseBackend | null = null

export function getBackend(): DatabaseBackend {
  if (!backendInstance) {
    // Default to localStorage if not configured
    const type = (process.env.NEXT_PUBLIC_BACKEND_TYPE || 'local-storage') as BackendConfig['type']

    const config: BackendConfig = {
      type,
      tursoUrl: process.env.TURSO_DATABASE_URL,
      tursoAuthToken: process.env.TURSO_AUTH_TOKEN,
      localDbPath: process.env.LOCAL_DB_PATH,
    }

    backendInstance = createBackend(config)
  }

  return backendInstance
}

export async function initBackend(): Promise<void> {
  const backend = getBackend()
  await backend.initialize()
}
