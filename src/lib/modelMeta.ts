interface ModelMeta {
  desc: string
}

// More-specific prefixes must come before less-specific ones.
const ENTRIES: { prefix: string; meta: ModelMeta }[] = [
  { prefix: 'qwen2.5-coder', meta: { desc: 'コーディング特化' } },
  { prefix: 'qwen2.5',       meta: { desc: '汎用・高精度' } },
  { prefix: 'qwen3.5',       meta: { desc: '高性能・マルチモーダル' } },
  { prefix: 'qwen3',         meta: { desc: '高性能汎用' } },
  { prefix: 'gemma3',        meta: { desc: '汎用＋画像対応' } },
  { prefix: 'gemma',         meta: { desc: '汎用・軽量' } },
  { prefix: 'moondream',     meta: { desc: '軽量・画像認識' } },
  { prefix: 'llava',         meta: { desc: '画像認識特化' } },
  { prefix: 'llama3.2',      meta: { desc: '汎用・軽量' } },
  { prefix: 'llama3',        meta: { desc: '汎用・高品質' } },
  { prefix: 'mistral',       meta: { desc: '汎用・高速' } },
  { prefix: 'phi4',          meta: { desc: '高効率・高性能' } },
  { prefix: 'phi3',          meta: { desc: '軽量・高速' } },
  { prefix: 'deepseek',      meta: { desc: 'コーディング・推論' } },
  { prefix: 'codellama',     meta: { desc: 'コーディング特化' } },
]

export function getModelDesc(name: string): string {
  const lower = name.toLowerCase()
  for (const { prefix, meta } of ENTRIES) {
    if (lower.startsWith(prefix)) return meta.desc
  }
  return ''
}
