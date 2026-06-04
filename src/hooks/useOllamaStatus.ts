import { useState, useEffect, useCallback } from 'react'
import { checkOllamaAlive, fetchModels } from '../lib/hermesClient'

export type OllamaStatus = 'checking' | 'disconnected' | 'no-models' | 'ready'

export function useOllamaStatus() {
  const [status, setStatus] = useState<OllamaStatus>('checking')

  const recheck = useCallback(async () => {
    setStatus('checking')
    const alive = await checkOllamaAlive()
    if (!alive) { setStatus('disconnected'); return }
    const models = await fetchModels()
    setStatus(models.length > 0 ? 'ready' : 'no-models')
  }, [])

  useEffect(() => { recheck() }, [recheck])

  return { status, recheck }
}
