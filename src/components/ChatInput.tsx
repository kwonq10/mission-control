import { useState, useRef, useEffect, type KeyboardEvent, type ClipboardEvent, type DragEvent } from 'react'

interface ChatInputProps {
  onSend: (text: string, images: string[]) => void
  disabled: boolean
  placeholder?: string
  isVision: boolean
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function ChatInput({
  onSend,
  disabled,
  placeholder = 'Send a message...',
  isVision,
}: ChatInputProps) {
  const [value, setValue]   = useState('')
  const [images, setImages] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Clear images when switching to a non-vision model
  useEffect(() => {
    if (!isVision) setImages([])
  }, [isVision])

  async function addFiles(files: File[]) {
    const imageFiles = files.filter(f => f.type.startsWith('image/'))
    if (imageFiles.length === 0) return
    const dataUrls = await Promise.all(imageFiles.map(fileToDataUrl))
    setImages(prev => [...prev, ...dataUrls])
  }

  function removeImage(index: number) {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  function submit() {
    const trimmed = value.trim()
    if ((!trimmed && images.length === 0) || disabled) return
    onSend(trimmed, isVision ? images : [])
    setValue('')
    setImages([])
    if (textRef.current) textRef.current.style.height = 'auto'
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    if (!isVision) return
    const items = Array.from(e.clipboardData.items)
    const imageFiles = items
      .filter(item => item.type.startsWith('image/'))
      .map(item => item.getAsFile())
      .filter((f): f is File => f !== null)
    if (imageFiles.length > 0) {
      e.preventDefault()
      addFiles(imageFiles)
    }
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    if (!isVision) return
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave() { setIsDragging(false) }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    if (!isVision) return
    addFiles(Array.from(e.dataTransfer.files))
  }

  const canSend = (value.trim().length > 0 || images.length > 0) && !disabled

  return (
    <div
      className={`chat-input-area${isDragging ? ' chat-input-area--drag' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isVision && images.length > 0 && (
        <div className="chat-img-previews">
          {images.map((src, i) => (
            <div key={i} className="chat-img-thumb">
              <img src={src} alt={`添付画像 ${i + 1}`} />
              <button
                className="chat-img-remove"
                onClick={() => removeImage(i)}
                title="削除"
              >✕</button>
            </div>
          ))}
        </div>
      )}

      <div className="chat-input-row">
        {isVision && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={e => { if (e.target.files) addFiles(Array.from(e.target.files)); e.target.value = '' }}
            />
            <button
              className="chat-img-btn"
              onClick={() => fileRef.current?.click()}
              disabled={disabled}
              title="画像を添付（クリック・ペースト・ドロップ対応）"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1.5" y="3" width="13" height="10" rx="1.5" />
                <circle cx="5.5" cy="7" r="1.2" fill="currentColor" stroke="none" />
                <path d="M1.5 11.5l3.5-3.5 2.5 2.5 2-2 4 3.5" />
              </svg>
            </button>
          </>
        )}
        <textarea
          ref={textRef}
          className="chat-input"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
        />
        <button
          className={`chat-send-btn${canSend ? '' : ' chat-send-btn--disabled'}`}
          onClick={submit}
          disabled={!canSend}
          aria-label="Send"
        >
          <svg viewBox="0 0 16 16" fill="currentColor">
            <path d="M1.7 1.3a.5.5 0 0 1 .6-.1l12 6a.5.5 0 0 1 0 .9l-12 6a.5.5 0 0 1-.7-.6L3.4 9 10 8 3.4 7 1.6 1.9a.5.5 0 0 1 .1-.6z" />
          </svg>
        </button>
      </div>

      {isVision && images.length === 0 && (
        <div className="chat-vision-hint">画像はクリック・ペースト・ドロップで添付できます</div>
      )}
    </div>
  )
}
