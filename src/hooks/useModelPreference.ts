import { useState, useEffect, useCallback } from 'react'
import { fetchWorkspace, saveWorkspace } from '../api/workspace'
import { fetchModels, checkVision } from '../lib/hermesClient'
import type { OllamaModel } from '../lib/hermesClient'

const DEFAULT_MODEL = (import.meta.env.VITE_OLLAMA_MODEL as string | undefined) ?? 'gemma3:4b'

export interface ModelPreference {
  model: string
  setModel: (m: string) => Promise<void>
  models: OllamaModel[]
  loadingModels: boolean
  refreshModels: () => Promise<void>
  isVision: boolean
}

export function useModelPreference(): ModelPreference {
  const [model, setModelState] = useState<string>(DEFAULT_MODEL)
  const [models, setModels] = useState<OllamaModel[]>([])
  const [loadingModels, setLoadingModels] = useState(true)
  const [wsLoaded, setWsLoaded] = useState(false)
  const [isVision, setIsVision] = useState(false)

  // Step 1: load persisted model from workspace.json
  useEffect(() => {
    fetchWorkspace()
      .then(data => {
        if (data.selectedModel) setModelState(data.selectedModel)
      })
      .catch(() => {})
      .finally(() => setWsLoaded(true))
  }, [])

  // Step 2: after persisted value is restored, fetch available models
  useEffect(() => {
    if (!wsLoaded) return
    fetchModels()
      .then(list => {
        setModels(list)
        if (list.length > 0) {
          setModelState(prev => {
            const found = list.some(m => m.name === prev)
            return found ? prev : list[0].name
          })
        }
      })
      .finally(() => setLoadingModels(false))
  }, [wsLoaded])

  const setModel = useCallback(async (next: string) => {
    setModelState(next)
    try {
      const data = await fetchWorkspace()
      await saveWorkspace({ ...data, selectedModel: next })
    } catch {
      // best-effort — UI state already updated
    }
  }, [])

  const refreshModels = useCallback(async () => {
    const list = await fetchModels()
    setModels(list)
  }, [])

  // Check vision capability whenever the selected model changes
  useEffect(() => {
    setIsVision(false)
    checkVision(model).then(setIsVision).catch(() => setIsVision(false))
  }, [model])

  return { model, setModel, models, loadingModels, refreshModels, isVision }
}
